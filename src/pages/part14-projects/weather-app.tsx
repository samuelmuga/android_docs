import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WeatherAppPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Weather App</h1>

      <h2>Definition</h2>
      <p>
        A weather app fetches real-time and forecast data from a remote API using the device's
        current location or a selected city. It displays temperature, humidity, wind speed, and
        extended forecasts in a reactive UI.
      </p>

      <h2>Purpose</h2>
      <p>
        Building a weather app demonstrates location-based APIs, HTTP networking with Retrofit,
        asynchronous data flows, caching strategies, and permission handling. It is a practical
        project for combining sensor data with remote REST services.
      </p>

      <h2>Architecture</h2>
      <p>
        The app follows a layered architecture. The UI layer observes a <code>WeatherViewModel</code>
        that exposes <code>StateFlow</code> outputs. The domain layer defines use cases for fetching
        and caching weather data. The data layer uses Retrofit for network calls and an optional
        Room cache to store recent results.
      </p>

      <Diagram
        title="Weather App Architecture"
        chart={`lowchart TD
    UI[Compose UI] -->|observes| VM[WeatherViewModel]
    VM -->|dispatches| UC[GetWeatherUseCase]
    VM -->|dispatches| UC2[GetForecastUseCase]
    UC -->|calls| REPO[WeatherRepository]
    UC2 -->|calls| REPO
    REPO -->|network| API[Retrofit / OpenWeatherMap]
    REPO -->|cache| DB[Room Cache]
    API -->|JSON| GSON[Gson Converter]
    LOCATION[FusedLocationProvider] -->|lat/lon| VM`}
      />

      <h2>OpenWeatherMap Integration</h2>
      <p>
        OpenWeatherMap provides current weather and 5-day forecast endpoints. Requests require
        an API key and geographic coordinates. Responses include <code>main</code>, <code>wind</code>,
        and <code>weather</code> arrays. The app should handle HTTP errors, timeouts, and network
        unavailability gracefully.
      </p>

      <CodeBlock
        title="Retrofit Service Definition"
        language="kotlin"
        code={`nterface WeatherApiService {
    @GET("data/2.5/weather")
    suspend fun getCurrentWeather(
        @Query("lat") lat: Double,
        @Query("lon") lon: Double,
        @Query("appid") apiKey: String,
        @Query("units") units: String = "metric"
    ): WeatherResponse

    @GET("data/2.5/forecast")
    suspend fun getForecast(
        @Query("lat") lat: Double,
        @Query("lon") lon: Double,
        @Query("appid") apiKey: String,
        @Query("units") units: String = "metric"
    ): ForecastResponse
}

data class WeatherResponse(
    val main: MainData,
    val wind: WindData,
    val weather: List<WeatherDescription>,
    val name: String,
    val dt: Long
)

data class ForecastResponse(
    val list: List<ForecastItem>,
    val city: CityInfo
)`}
      />

      <h2>Location-Based Requests</h2>
      <p>
        The app requests <code>ACCESS_FINE_LOCATION</code> and uses
        <code>FusedLocationProviderClient</code> to obtain a single high-accuracy location fix.
        Location updates are tied to the Activity or Service lifecycle to avoid leaks. When the user
        denies permission, the app falls back to a manual city search via geocoding.
      </p>

      <CodeBlock
        title="Location Permission and Fetch"
        language="kotlin"
        code={`lass LocationManager(private val context: Context) {
    private val fusedClient = LocationServices.getFusedLocationProviderClient(context)

    @SuppressLint("MissingPermission")
    suspend fun getCurrentLocation(): Location? = suspendCoroutine { cont ->
        fusedClient.lastLocation
            .addOnSuccessListener { cont.resume(it) }
            .addOnFailureListener { cont.resumeWithException(it) }
    }
}

class WeatherViewModel(
    private val locationManager: LocationManager,
    private val repository: WeatherRepository
) : ViewModel() {
    private val _weather = MutableStateFlow<WeatherUiState>(WeatherUiState.Loading)
    val weather: StateFlow<WeatherUiState> = _weather.asStateFlow()

    fun loadWeather() = viewModelScope.launch {
        _weather.value = WeatherUiState.Loading
        val location = locationManager.getCurrentLocation()
        val weather = if (location != null) {
            repository.getCurrentWeather(location.latitude, location.longitude)
        } else {
            repository.getCurrentWeatherByCity("London")
        }
        _weather.value = WeatherUiState.Success(weather)
    }
}`}
      />

      <h2>Caching Strategy</h2>
      <p>
        To reduce API calls and support offline reading, the repository caches responses in Room
        with a timestamp. The cache is considered valid for 30 minutes. When the network is
        unavailable, the app returns cached data and marks the UI as stale.
      </p>

      <Callout type="note" title="API Key Security">
        Never commit API keys to version control. Use local.properties or the
        BuildConfig field generated by the OpenWeatherMap key plugin. Rotating keys without
        code changes minimizes exposure.
      </Callout>

      <QuizCard
        question="Which Retrofit method annotation is used for a GET request that accepts query parameters?"
        options={['@POST', '@GET', '@Body', '@Headers']}
        correctIndex={1}
        explanation="@GET marks the method as an HTTP GET request. Query parameters are passed with @Query, path segments with @Path, and the request body with @Body."
      />

      <ExerciseCard
        title="Implement Weather Caching"
        description="Create a Room entity that stores WeatherResponse with a cached timestamp. Modify the repository to return cached data when the cache is younger than 30 minutes and refresh the cache in the background when it expires."
        difficulty="Intermediate"
        solution={`Entity(tableName = "cached_weather")
data class CachedWeather(
    @PrimaryKey val city: String,
    val responseJson: String,
    val cachedAt: Long
)

class WeatherRepository @Inject constructor(
    private val api: WeatherApiService,
    private val dao: WeatherCacheDao,
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO
) {
    suspend fun getCurrentWeather(lat: Double, lon: Double): WeatherResponse {
        return withContext(ioDispatcher) {
            val cached = dao.getByCity("\$lat,\$lon")
            val now = System.currentTimeMillis()
            if (cached != null && now - cached.cachedAt < CACHE_DURATION_MS) {
                return@withContext Json.decodeFromString(cached.responseJson)
            }
            val fresh = api.getCurrentWeather(lat, lon, BuildConfig.OPEN_WEATHER_API_KEY)
            dao.insert(CachedWeather("\$lat,\$lon", Json.encodeToString(fresh), now))
            fresh
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        A weather app is a practical introduction to mobile networking. Retrofit simplifies REST
        communication, location APIs provide context-aware data, and Room caching ensures
        resilience. Error handling, permission flows, and offline UX are the primary challenges
        addressed by this project.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part13/ci-cd" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: CI/CD
        </Link>
        <Link to="/part14/note-app" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Note Taking Application →
        </Link>
      </div>
    </div>
  )
}
