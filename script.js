const API_KEY = '7dd640eb662aef5b1fe7f1fe959b54fd';
const API_URL = `https://api.themoviedb.org/3`;
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const moviesEl = document.getElementById('movies');
const favoritesEl = document.getElementById('favorites');
const watchlistEl = document.getElementById('watchlist');
const searchInput = document.getElementById('search');
const sortFavorites = document.getElementById('sortFavorites');

const movieModal = document.getElementById('movieModal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalOverview = document.getElementById('modalOverview');
const modalDate = document.getElementById('modalDate');
const modalRating = document.getElementById('modalRating');
const modalGenres = document.getElementById('modalGenres');
const closeModal = document.getElementById('closeModal');
const watchNowBtn = document.getElementById('watchNowBtn');
const addWatchlistBtn = document.getElementById('addWatchlistBtn');

let currentMovieId = null;

// Fetch trending movies
async function getTrending(){
  const res = await fetch(`${API_URL}/trending/movie/week?api_key=${API_KEY}`);
  const data = await res.json();
  displayMovies(data.results, moviesEl);
}

// Display movies
function displayMovies(movies, container){
  container.innerHTML = movies.map(m=>`
    <div class="movie-card" onclick='openModal(${JSON.stringify(m)})'>
      <img src="${m.poster_path? IMG_URL + m.poster_path : ''}" alt="${m.title}">
      <div class="movie-overlay">
        <h4>${m.title}</h4>
        <p>Rating: ${m.vote_average}</p>
        <p>Release: ${m.release_date}</p>
      </div>
      <button onclick='addFavorite(event, ${JSON.stringify({movieId:m.id,title:m.title,posterPath:m.poster_path,rating:m.vote_average})})'>Add to Favorites</button>
    </div>
  `).join('');
}

// Favorites
function addFavorite(e,movie){
  e.stopPropagation();
  let favs = JSON.parse(localStorage.getItem('favorites')||'[]');
  if(favs.find(f=>f.movieId===movie.movieId)) return alert('Already in favorites');
  favs.push(movie);
  localStorage.setItem('favorites',JSON.stringify(favs));
  displayFavorites();
}

function removeFavorite(id){
  let favs = JSON.parse(localStorage.getItem('favorites')||'[]');
  favs = favs.filter(f=>f.movieId!==id);
  localStorage.setItem('favorites',JSON.stringify(favs));
  displayFavorites();
}

function displayFavorites(){
  let favs = JSON.parse(localStorage.getItem('favorites')||'[]');
  const sortType = sortFavorites.value;
  if(sortType==='alpha') favs.sort((a,b)=>a.title.localeCompare(b.title));
  if(sortType==='rating') favs.sort((a,b)=>b.rating - a.rating);

  favoritesEl.innerHTML = favs.map(f=>`
    <div class="movie-card">
      <img src="${f.posterPath?IMG_URL+f.posterPath:''}" alt="${f.title}">
      <h4>${f.title}</h4>
      <button onclick='removeFavorite(${f.movieId})'>Remove</button>
    </div>
  `).join('');
}

// Watchlist
function addWatchlist(movie){
  let list = JSON.parse(localStorage.getItem('watchlist')||'[]');
  if(list.find(f=>f.movieId===movie.id)) return alert('Already in Watchlist');
  list.push({movieId: movie.id, title: movie.title, posterPath: movie.poster_path});
  localStorage.setItem('watchlist',JSON.stringify(list));
  displayWatchlist();
}

function displayWatchlist(){
  let list = JSON.parse(localStorage.getItem('watchlist')||'[]');
  watchlistEl.innerHTML = list.map(f=>`
    <div class="movie-card">
      <img src="${f.posterPath?IMG_URL+f.posterPath:''}" alt="${f.title}">
      <h4>${f.title}</h4>
    </div>
  `).join('');
}

// Open modal
async function openModal(movie){
  currentMovieId = movie.id;
  modalImg.src = movie.poster_path?IMG_URL+movie.poster_path:'';
  modalTitle.textContent = movie.title;
  modalOverview.textContent = movie.overview||'No summary available';
  modalDate.textContent = movie.release_date||'N/A';
  modalRating.textContent = movie.vote_average||'N/A';
  modalGenres.textContent = movie.genre_ids? movie.genre_ids.join(', '):'N/A';

  const trailerContainer = document.getElementById('trailerContainer');
  const trailerFrame = document.getElementById('trailerFrame');
  trailerContainer.style.display='none';
  trailerFrame.src='';

  try{
    const res = await fetch(`${API_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`);
    const data = await res.json();
    const trailer = data.results.find(v=>v.type==='Trailer' && v.site==='YouTube');
    if(trailer){
      trailerFrame.src=`https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
      trailerContainer.style.display='block';
    }
  } catch(err){ console.log('No trailer found', err); }

  movieModal.style.display='block';
}

// Modal events
closeModal.onclick = ()=>{ document.getElementById('trailerFrame').src=''; movieModal.style.display='none'; };
window.onclick = e=>{ if(e.target===movieModal){ document.getElementById('trailerFrame').src=''; movieModal.style.display='none'; } };

// Watch Now & Watchlist buttons
watchNowBtn.onclick = ()=>{ if(currentMovieId) window.open(`https://www.themoviedb.org/movie/${currentMovieId}`, '_blank'); };
addWatchlistBtn.onclick = ()=>{ if(currentMovieId) addWatchlist({id: currentMovieId, title: modalTitle.textContent, poster_path: modalImg.src.replace(IMG_URL,'')}); };

// Search
let searchTimeout;
searchInput.addEventListener('keyup', e=>{
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(()=>{ if(e.key==='Enter') searchMovies(searchInput.value); },300);
});
async function searchMovies(query){
  const res = await fetch(`${API_URL}/search/movie?api_key=${API_KEY}&query=${query}`);
  const data = await res.json();
  displayMovies(data.results, moviesEl);
}

// Initialize
getTrending();
displayFavorites();
displayWatchlist();
