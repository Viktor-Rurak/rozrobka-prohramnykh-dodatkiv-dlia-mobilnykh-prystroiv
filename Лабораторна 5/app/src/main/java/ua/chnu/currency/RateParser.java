package ua.chnu.currency;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Java-частина: розбирає відповідь НБУ і рахує конвертацію.
 * Kotlin-код (MainActivity) викликає ці методи так само, як свої.
 */
public class RateParser {

    /** Один курс: "USD", "Долар США", 41.25 (гривень за 1 одиницю валюти). */
    public static class Rate {
        public final String code;
        public final String name;
        public final double rate;

        public Rate(String code, String name, double rate) {
            this.code = code;
            this.name = name;
            this.rate = rate;
        }
    }

    /**
     * НБУ повертає масив об'єктів:
     * [{"cc":"USD","txt":"Долар США","rate":41.25,"exchangedate":"03.12.2026"}, ...]
     */
    public static List<Rate> parse(String json) throws JSONException {
        JSONArray array = new JSONArray(json);
        List<Rate> result = new ArrayList<>();
        for (int i = 0; i < array.length(); i++) {
            JSONObject item = array.getJSONObject(i);
            result.add(new Rate(
                    item.getString("cc"),
                    item.getString("txt"),
                    item.getDouble("rate")));
        }
        return result;
    }

    /** Дата курсу з першого елемента, наприклад "03.12.2026". */
    public static String parseDate(String json) throws JSONException {
        JSONArray array = new JSONArray(json);
        return array.length() > 0 ? array.getJSONObject(0).getString("exchangedate") : "";
    }

    /** Скільки валюти можна купити за суму в гривнях. */
    public static double convert(double amountUah, Rate rate) {
        return amountUah / rate.rate;
    }
}
