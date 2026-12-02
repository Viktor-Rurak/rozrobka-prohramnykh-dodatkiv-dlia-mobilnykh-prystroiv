package ua.chnu.currency

import android.app.Activity
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.ListView
import android.widget.Spinner
import android.widget.TextView
import java.net.URL
import kotlin.concurrent.thread

// Kotlin-частина: керує екраном. Знаходить елементи з activity_main.xml,
// завантажує курси з інтернету і показує результат конвертації.
class MainActivity : Activity() {

    private val apiUrl = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json"

    // Список курсів, отриманий від НБУ (поки що порожній)
    private var rates: List<RateParser.Rate> = emptyList()

    // Елементи екрана. lateinit — значення присвоїмо в onCreate
    private lateinit var tvDate: TextView
    private lateinit var etAmount: EditText
    private lateinit var spCurrency: Spinner
    private lateinit var tvResult: TextView
    private lateinit var btnRefresh: Button
    private lateinit var lvRates: ListView

    // Викликається один раз, коли екран створюється
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        tvDate = findViewById(R.id.tvDate)
        etAmount = findViewById(R.id.etAmount)
        spCurrency = findViewById(R.id.spCurrency)
        tvResult = findViewById(R.id.tvResult)
        btnRefresh = findViewById(R.id.btnRefresh)
        lvRates = findViewById(R.id.lvRates)

        btnRefresh.setOnClickListener { loadRates() }

        // Перераховуємо результат при кожній зміні суми…
        etAmount.addTextChangedListener(object : TextWatcher {
            override fun afterTextChanged(s: Editable?) = updateResult()
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
        })

        // …і при виборі іншої валюти
        spCurrency.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) =
                updateResult()
            override fun onNothingSelected(parent: AdapterView<*>?) {}
        }

        loadRates()
    }

    // Мережевий запит не можна робити в головному потоці (інтерфейс "завис" би),
    // тому запускаємо окремий потік, а результат повертаємо через runOnUiThread
    private fun loadRates() {
        tvDate.text = "Завантаження курсів…"
        btnRefresh.isEnabled = false

        thread {
            try {
                val json = URL(apiUrl).readText()
                val list = RateParser.parse(json)   // виклик Java-коду з Kotlin
                val date = RateParser.parseDate(json)
                runOnUiThread { showRates(list, date) }
            } catch (e: Exception) {
                runOnUiThread {
                    tvDate.text = "Не вдалося завантажити курси. Перевірте інтернет."
                    btnRefresh.isEnabled = true
                }
            }
        }
    }

    private fun showRates(list: List<RateParser.Rate>, date: String) {
        // Популярні валюти — на початок, решта за алфавітом
        val popular = listOf("USD", "EUR", "PLN", "GBP")
        rates = list.sortedWith(compareBy({ it.code !in popular }, { popular.indexOf(it.code) }, { it.code }))

        tvDate.text = "Курс НБУ на $date"
        btnRefresh.isEnabled = true

        // Випадаючий список: лише коди валют
        spCurrency.adapter = ArrayAdapter(
            this, android.R.layout.simple_spinner_dropdown_item, rates.map { it.code }
        )

        // Список усіх курсів: "USD  41.2500 ₴ — Долар США"
        lvRates.adapter = ArrayAdapter(
            this, android.R.layout.simple_list_item_1,
            rates.map { "${it.code}   ${"%.4f".format(it.rate)} ₴ — ${it.name}" }
        )

        updateResult()
    }

    private fun updateResult() {
        val rate = rates.getOrNull(spCurrency.selectedItemPosition)
        // Дозволяємо вводити і "10.5", і "10,5"
        val amount = etAmount.text.toString().replace(',', '.').toDoubleOrNull()

        tvResult.text = when {
            rate == null -> "—"
            amount == null -> "Введіть суму"
            else -> "%.2f ₴ = %.2f %s".format(amount, RateParser.convert(amount, rate), rate.code)
        }
    }
}
