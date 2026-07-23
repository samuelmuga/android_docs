import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function RetrofitPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Retrofit</h1>

      <h2>Definition</h2>
      <p>
        Retrofit is a type-safe HTTP client for Android and Java developed by Square. It converts
        a Kotlin or Java interface into an implementation that performs HTTP calls. At runtime,
        Retrofit uses reflection (and annotation processors for some features) to build
        <code>OkHttp Call</code> objects from method declarations, serializing parameters into
        URLs, query strings, headers, and request bodies, and deserializing responses with a
        configurable converter.
      </p>

      <h2>Architecture</h2>
      <p>
        A <code>Retrofit</code> instance is created via <code>Retrofit.Builder</code>. You supply
        a <code>baseUrl</code> (must end in <code>/</code>), a <code>converterFactory</code>
        (e.g., <code>MoshiConverterFactory</code> or <code>GsonConverterFactory</code>), and an
        optional <code>callAdapterFactory</code> (e.g., <code>CoroutineCallAdapterFactory</code>
        in older versions, now built in). Under the hood, Retrofit delegates actual transport to
        an <code>OkHttpClient</code> via <code>.client()</code>; if none is set, it uses a default
        shared instance.
      </p>

      <Diagram
        title="Retrofit request pipeline"
        chart={`lowchart LR
    A[Interface Method] --> B[Annotation Processor + Proxy]
    B --> C[OkHttp Request Builder]
    C --> D[OkHttpClient]
    D --> E[Server]
    E --> F[Response + Body]
    F --> G[Converter: JSON to Model]
    G --> H[Call / suspend Model]`}
      />

      <h2>Defining the API Interface</h2>
      <p>
        Each method is annotated with an HTTP method and a relative path. Path parameters use
        <code>{`Path`}</code>, query parameters use <code>{`Query`}</code>, headers use
        <code>{`Header`}</code> or <code>{`Headers`}</code>, the body uses <code>{`Body`}</code>,
        and form fields use <code>{`Field`}</code> with a <code>{`FormUrlEncoded`}</code>
        method annotation. The relative path is appended to <code>baseUrl</code>.
      </p>

      <CodeBlock
        title="Retrofit API interface"
        language="kotlin"
        kotlin={`nterface UserService {
    @GET("users/{id}")
    suspend fun getUser(@Path("id") id: Int): User

    @GET("users")
    suspend fun listUsers(@Query("page") page: Int): List<User>

    @POST("users")
    suspend fun createUser(@Body user: UserCreate): User

    @FormUrlEncoded
    @POST("auth/login")
    suspend fun login(
        @Field("email") email: String,
        @Field("password") password: String
    ): Token

    @Headers("Accept: application/json")
    @GET("users")
    fun listUsersSync(): Call<List<User>>
}`}
        java={`ublic interface UserService {
    @GET("users/{id}")
    Call<User> getUser(@Path("id") int id);

    @GET("users")
    Call<List<User>> listUsers(@Query("page") int page);

    @POST("users")
    Call<User> createUser(@Body UserCreate user);

    @FormUrlEncoded
    @POST("auth/login")
    Call<Token> login(
        @Field("email") String email,
        @Field("password") String password);
}`}
      />

      <h2>Building the Retrofit Instance</h2>
      <p>
        The <code>baseUrl</code> must terminate with a slash; otherwise Retrofit throws
        <code>IllegalArgumentException</code>. A <code>Converter.Factory</code> determines how
        request bodies are written and response bodies are read. Without a converter, only
        <code>ResponseBody</code> and <code>Void</code> return types are permitted.
      </p>

      <CodeBlock
        title="Retrofit instance with Moshi and OkHttp"
        language="kotlin"
        kotlin={`al moshi = Moshi.Builder().add(KotlinJsonAdapterFactory()).build()
val okHttp = OkHttpClient.Builder()
    .addInterceptor(HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BODY
    })
    .build()

val retrofit = Retrofit.Builder()
    .baseUrl("https://api.example.com/")
    .client(okHttp)
    .addConverterFactory(MoshiConverterFactory.create(moshi))
    .build()

val userService = retrofit.create(UserService::class.java)`}
        java={`oshi moshi = new Moshi.Builder().build();
OkHttpClient okHttp = new OkHttpClient.Builder().build();

Retrofit retrofit = new Retrofit.Builder()
    .baseUrl("https://api.example.com/")
    .client(okHttp)
    .addConverterFactory(MoshiConverterFactory.create(moshi))
    .build();

UserService userService = retrofit.create(UserService.class);`}
      />

      <h2>Coroutines Support</h2>
      <p>
        When a method is declared <code>suspend</code> and returns a model type (not
        <code>Call</code>), Retrofit enqueues the request on OkHttp and suspends the calling
        coroutine. The body is deserialized and returned directly on success. On failure, a
        <code>HttpException</code> is thrown for non-2xx responses, wrapping the response; an
        <code>IOException</code> is thrown for transport failures. The call runs on OkHttp's
        dispatcher thread, not the main thread, but the coroutine resumes on the original
        dispatcher (e.g., <code>Dispatchers.IO</code> if launched there).
      </p>

      <CodeBlock
        title="Calling a suspend function inside a ViewModel"
        language="kotlin"
        kotlin={`lass UserViewModel(private val api: UserService) : ViewModel() {
    private val _state = MutableStateFlow<UserState>(UserState.Loading)
    val state = _state.asStateFlow()

    fun load(id: Int) = viewModelScope.launch {
        _state.value = runCatching { api.getUser(id) }
            .fold(
                onSuccess = { UserState.Success(it) },
                onFailure = { UserState.Error(it) }
            )
    }
}`}
        java={`ublic class UserViewModel extends ViewModel {
    private final MutableLiveData<UserState> state = new MutableLiveData<>();
    private final UserService api;

    public UserViewModel(UserService api) { this.api = api; }

    public void load(int id) {
        api.getUser(id).enqueue(new Callback<User>() {
            @Override public void onResponse(Call<User> call, Response<User> resp) {
                if (resp.isSuccessful()) state.setValue(UserState.success(resp.body()));
                else state.setValue(UserState.error(new RuntimeException("HTTP " + resp.code())));
            }
            @Override public void onFailure(Call<User> call, Throwable t) {
                state.setValue(UserState.error(t));
            }
        });
    }
}`}
      />

      <h2>Converters</h2>
      <p>
        A <code>Converter.Factory</code> adapts between <code>RequestBody</code> /
        <code>ResponseBody</code> and types. Common factories: <code>GsonConverterFactory</code>,
        <code>MoshiConverterFactory</code>, <code>ScalarsConverterFactory</code> (String,
        primitives), and <code>WireConverterFactory</code> (protobuf). Multiple factories may be
        added; Retrofit tries each in order until one returns a non-null adapter.
      </p>

      <Diagram
        title="Response conversion flow"
        chart={`equenceDiagram
    participant VM as ViewModel (coroutine)
    participant R as Retrofit
    participant O as OkHttpClient
    participant C as Converter
    VM->>R: suspend getUser(42)
    R->>O: enqueue Call
    O-->>R: Response<ResponseBody>
    R->>C: fromResponseBody(User::class)
    C-->>R: User instance
    R-->>VM: User (resume)`}
      />

      <h2>Error Handling</h2>
      <p>
        For <code>Call</code>-returning methods, inspect <code>response.isSuccessful</code> and
        read <code>response.errorBody()</code> for non-2xx. For <code>suspend</code> methods,
        catch <code>HttpException</code>, whose <code>response()</code> exposes the full
        <code>Response</code>; parse <code>response.errorBody()?.string()</code> for the error
        payload. A <code>Call</code> adapter such as <code>Result</code> (added natively in
        Retrofit 2.11) can wrap both outcomes.
      </p>

      <CodeBlock
        title="Parsing error bodies in a suspend call"
        language="kotlin"
        kotlin={`uspend fun safeGetUser(id: Int): User? {
    return try {
        api.getUser(id)
    } catch (e: HttpException) {
        val errorJson = e.response()?.errorBody()?.string()
        val apiError = parseApiError(errorJson)
        Timber.e("API error \${apiError.code}: \${apiError.message}")
        null
    } catch (e: IOException) {
        Timber.e(e, "Transport failure")
        null
    }
}`}
        java={`ublic User safeGetUser(int id) {
    try {
        Response<User> resp = api.getUser(id).execute();
        if (resp.isSuccessful()) return resp.body();
        String err = resp.errorBody() != null ? resp.errorBody().string() : "";
        Log.e("API", err);
        return null;
    } catch (IOException e) {
        Log.e("API", "transport", e);
        return null;
    }
}`}
      />

      <Callout type="warning" title="Forgetting the trailing slash on baseUrl">
        <code>baseUrl("https://api.example.com")</code> without a trailing slash throws at build
        time. Retrofit resolves relative paths against the last path segment of the base URL, so a
        missing slash produces incorrect final URLs. Always end baseUrl with <code>/</code>.
      </Callout>

      <QuizCard
        question="In Retrofit, what is thrown for a non-2xx response when calling a suspend function returning a model type?"
        options={['IOException', 'HttpException', 'IllegalStateException', 'ConversionException']}
        correctIndex={1}
        explanation="Retrofit throws HttpException for non-2xx responses in suspend methods. The exception carries the full Response via response(). IOException is thrown for transport-level failures (no response)."
      />

      <QuizCard
        question="Which builder method is required so Retrofit can serialize JSON request bodies and deserialize responses?"
        options={['.addCallAdapterFactory()', '.addConverterFactory()', '.client()', '.baseUrl() only']}
        correctIndex={1}
        explanation="A Converter.Factory (via addConverterFactory) performs JSON<->model mapping. Without it, only ResponseBody and Void return types are allowed. baseUrl is required but unrelated to serialization."
      />

      <ExerciseCard
        title="Paginated search endpoint"
        description="Declare a Retrofit interface method that performs GET /search with a required @Query('q'), an optional @Query('page') defaulting to 1, an @Header('Authorization') bearer token, and returns a suspend List<Result>. Then build the instance with Moshi and call it from a ViewModel with error handling."
        difficulty="Intermediate"
        solution={`nterface SearchApi {
    @GET("search")
    suspend fun search(
        @Query("q") query: String,
        @Query("page") page: Int = 1,
        @Header("Authorization") auth: String
    ): List<Result>
}

// ViewModel
fun runSearch(q: String) = viewModelScope.launch {
    runCatching { api.search(q, auth = "Bearer \$token") }
        .onSuccess { _results.value = it }
        .onFailure { _error.value = it }
}`}
      />

      <h2>Summary</h2>
      <p>
        Retrofit maps annotated interface methods to OkHttp calls and decouples transport from
        serialization through converters and call adapters. Suspend functions integrate directly
        with coroutines, throwing HttpException for protocol errors. Correct baseUrl formatting and
        error-body handling are essential for production use.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part8/http-rest" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: HTTP and REST
        </Link>
        <Link to="/part8/okhttp" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: OkHttp →
        </Link>
      </div>
    </div>
  )
}
