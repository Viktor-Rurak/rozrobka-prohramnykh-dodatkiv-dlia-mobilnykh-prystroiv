// Демо-дані у форматі відповіді OMDb (поле Search). Використовуються, коли немає API-ключа.
const movie = (Title, Year, imdbID, Type = 'movie') => ({ Title, Year, imdbID, Type, Poster: 'N/A' });

export const MOCK_MOVIES = [
  movie('Star Wars: Episode IV - A New Hope', '1977', 'tt0076759'),
  movie('Star Wars: Episode V - The Empire Strikes Back', '1980', 'tt0080684'),
  movie('Star Wars: Episode VI - Return of the Jedi', '1983', 'tt0086190'),
  movie('Star Wars: Episode I - The Phantom Menace', '1999', 'tt0120915'),
  movie('Star Wars: Episode II - Attack of the Clones', '2002', 'tt0121765'),
  movie('Star Wars: Episode III - Revenge of the Sith', '2005', 'tt0121766'),
  movie('Star Wars: The Clone Wars', '2008', 'tt1185834'),
  movie('Star Wars: Episode VII - The Force Awakens', '2015', 'tt2488496'),
  movie('Rogue One: A Star Wars Story', '2016', 'tt3748528'),
  movie('Star Wars: Episode VIII - The Last Jedi', '2017', 'tt2527336'),
  movie('Solo: A Star Wars Story', '2018', 'tt3778644'),
  movie('Star Wars: Episode IX - The Rise of Skywalker', '2019', 'tt2527338'),
  movie('Batman Begins', '2005', 'tt0372784'),
  movie('The Dark Knight', '2008', 'tt0468569'),
  movie('Inception', '2010', 'tt1375666'),
];
