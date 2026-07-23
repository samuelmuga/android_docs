import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function OkHttpPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>OkHttp</h1>

      <h2>Definition</h2>
      <p>
        OkHttp is an HTTP client that handles application-layer request/response exchange over
        socket connections. It manages connection reuse, transparent compression, response
        caching, and protocol negotiation (HTTP/1.1 and HTTP/2). On Android it is the transport
        layer beneath Retrofit and most modern networking stacks.
      </p>

      <h2>Core Types</h2>
      <ul>
        <li><strong>OkHttpClient</strong> &mdash; The configurable entry point. Holds interceptors, the connection pool, the cache, the dispatcher, and timeouts. Instances are expensive; share one.</li>
        <li><strong>Request</strong> &mdash; Immutable description of an HTTP request (URL, method, headers, body).</li>
        <li><strong>Call</strong> &mdash; A prepared request. <code>execute()</code> blocks; <code>enqueue()</code> delivers on the dispatcher thread pool.</li>
        <li><strong>Response</strong> &mdash; The result. The body is a one-shot stream; always close it or use <code>response.use { }</code>.</li>
      </ul>

      <CodeBlock
        title="Configuring an OkHttpClient"
        language="kotlin"
        kotlin={`al client = OkHttpClient.Builder()
    .connectTimeout(10, TimeUnit.SECONDS)
    .readTimeout(30, TimeUnit.SECONDS)
    .writeTimeout(30, TimeUnit.SECONDS)
    .retryOnConnectionFailure(true)
    .cache(Cache(File(context.cacheDir, "http"), 10L * 1024 * 1024))
    .build()`}
        java={`kHttpClient client = new OkHttpClient.Builder()
    .connectTimeout(10, TimeUnit.SECONDS)
    .readTimeout(30, TimeUnit.SECONDS)
    .writeTimeout(30, TimeUnit.SECONDS)
    .retryOnConnectionFailure(true)
    .cache(new Cache(new File(context.getCacheDir(), "http"), 10L * 1024 * 1024))
    .build();`}
      />

      <h2>Interceptors</h2>
      <p>
        Interceptors are chained. An <strong>application interceptor</strong> (added via
        <code>addInterceptor</code>) is invoked once per call, before the request is sent and
        before OkHttp resolves redirects/retries; it does not see redirected requests. A
        <strong>network interceptor</strong> (added via <code>addNetworkInterceptor</code>) is
        invoked for every network-level exchange, so it observes redirects and retries and can
        access the connection. Interceptors run in order; each calls
        <code>chain.proceed(request)</code> to pass control down the chain and receives the
        response back.
      </p>

      <Diagram
        title="Interceptor chain order"
        chart={`lowchart LR
    A[Application Interceptor 1] --> B[Application Interceptor 2]
    B --> C[Retry/Redirect Engine]
    C --> D[Network Interceptor]
    D --> E[Call Server]
    E --> F[Response up the chain]`}
      />

      <CodeBlock
        title="Auth and logging interceptors"
        language="kotlin"
        kotlin={`lass AuthInterceptor(private val tokenProvider: () -> String) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val req = chain.request().newBuilder()
            .header("Authorization", "Bearer \${tokenProvider()}")
            .build()
        return chain.proceed(req)
    }
}

val client = OkHttpClient.Builder()
    .addInterceptor(AuthInterceptor { session.token })
    .addInterceptor(HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BASIC
    })
    .build()`}
        java={`lass AuthInterceptor implements Interceptor {
    private final Supplier<String> tokenProvider;
    AuthInterceptor(Supplier<String> tokenProvider) { this.tokenProvider = tokenProvider; }

    @Override public Response intercept(Chain chain) throws IOException {
        Request req = chain.request().newBuilder()
            .header("Authorization", "Bearer " + tokenProvider.get())
            .build();
        return chain.proceed(req);
    }
}`}
      />

      <h2>Connection Pooling</h2>
      <p>
        OkHttp maintains a <code>ConnectionPool</code> that keeps idle connections alive for reuse,
        avoiding the TCP and TLS handshake cost of new connections. By default up to 5 idle
        connections are retained, each for 5 minutes. For HTTP/2, multiple streams share a single
        socket, multiplying throughput. Connections are keyed by address (host, port, scheme, proxy),
        so requests to the same origin reuse the same pooled socket.
      </p>

      <CodeBlock
        title="Custom connection pool"
        language="kotlin"
        kotlin={`al pool = ConnectionPool(
    maxIdleConnections = 10,
    keepAliveDuration = 5,
    timeUnit = TimeUnit.MINUTES
)
val client = OkHttpClient.Builder()
    .connectionPool(pool)
    .build()`}
        java={`onnectionPool pool = new ConnectionPool(10, 5, TimeUnit.MINUTES);
OkHttpClient client = new OkHttpClient.Builder()
    .connectionPool(pool)
    .build();`}
      />

      <h2>Caching</h2>
      <p>
        The <code>Cache</code> stores responses on disk and implements the HTTP RFC 7234 rules.
        Responses are cached only if the server sends appropriate <code>Cache-Control</code> /
        <code>Expires</code> headers and the request method is cacheable (GET/HEAD). A
        <code>CacheControl</code> request header such as <code>CacheControl.FORCE_CACHE</code>
        restricts a request to the cache (failing with 504 if absent),
        <code>FORCE_NETWORK</code> bypasses it. Cache size is bounded in bytes; eviction uses an
        LRU policy.
      </p>

      <CodeBlock
        title="Forcing cache or network"
        language="kotlin"
        kotlin={`al request = Request.Builder()
    .url("https://api.example.com/config")
    .cacheControl(CacheControl.FORCE_CACHE)
    .build()

// Or only network:
val request2 = Request.Builder()
    .url("https://api.example.com/live")
    .cacheControl(CacheControl.FORCE_NETWORK)
    .build()`}
        java={`equest request = new Request.Builder()
    .url("https://api.example.com/config")
    .cacheControl(CacheControl.FORCE_CACHE)
    .build();`}
      />

      <h2>WebSocket</h2>
      <p>
        <code>OkHttpClient.newWebSocket(request, listener)</code> upgrades an HTTP connection to a
        WebSocket (RFC 6455) via the <code>Upgrade: websocket</code> handshake. The returned
        <code>WebSocket</code> exposes <code>send(String)</code> / <code>send(ByteString)</code>,
        <code>close(code, reason)</code>, and <code>cancel()</code>. The
        <code>WebSocketListener</code> callbacks &mdash; <code>onOpen</code>, <code>onMessage</code>,
        <code>onClosing</code>, <code>onClosed</code>, <code>onFailure</code> &mdash; are invoked on
        a dedicated OkHttp thread; marshall to the main thread for UI updates. See the dedicated
        WebSockets chapter for details.
      </p>

      <CodeBlock
        title="Opening a WebSocket"
        language="kotlin"
        kotlin={`al request = Request.Builder().url("wss://api.example.com/feed").build()
val ws = client.newWebSocket(request, object : WebSocketListener() {
    override fun onOpen(webSocket: WebSocket, response: Response) {
        webSocket.send({"type":"subscribe"})
    }
    override fun onMessage(webSocket: WebSocket, text: String) {
        // handle inbound frame on OkHttp thread
    }
    override fun onFailure(webSocket: WebSocket, t: Throwable, r: Response?) {
        // connection error
    }
})`}
        java={`equest request = new Request.Builder().url("wss://api.example.com/feed").build();
WebSocket ws = client.newWebSocket(request, new WebSocketListener() {
    @Override public void onOpen(WebSocket webSocket, Response response) {
        webSocket.send({"type":"subscribe"});
    }
    @Override public void onMessage(WebSocket webSocket, String text) { }
    @Override public void onFailure(WebSocket webSocket, Throwable t, Response r) { }
});`}
      />

      <Diagram
        title="WebSocket lifecycle"
        chart={`tateDiagram-v2
    [*] --> Connecting
    Connecting --> Open: handshake 101
    Open --> Open: send/receive frames
    Open --> Closing: close frame
    Closing --> Closed
    Open --> Closed: failure
    Closed --> [*]`}
      />

      <Callout type="warning" title="ResponseBody must be closed">
        <code>Response.body()</code> is a stream backed by the connection. If you call
        <code>execute()</code> and never consume or close the body, the connection cannot be
        returned to the pool and is leaked. Use <code>response.use {'{'} it.body?.string() {'}'}</code>
        or read the body fully.
      </Callout>

      <QuizCard
        question="What distinguishes an application interceptor from a network interceptor in OkHttp?"
        options={[
          'Application interceptors run on a background thread only',
          'Network interceptors observe every network exchange including redirects and retries',
          'Application interceptors can only modify the response',
          'Network interceptors are added with addInterceptor'
        ]}
        correctIndex={1}
        explanation="Network interceptors (addNetworkInterceptor) are invoked for each network-level exchange, so they see redirects and retries and have access to the connection. Application interceptors are called once per logical call."
      />

      <QuizCard
        question="Why does OkHttp keep a ConnectionPool?"
        options={[
          'To store response bodies indefinitely',
          'To reuse sockets and avoid repeated TCP/TLS handshakes',
          'To compress request payloads',
          'To parse JSON'
        ]}
        correctIndex={1}
        explanation="The ConnectionPool retains idle connections so subsequent requests to the same address reuse the socket, eliminating handshake latency. HTTP/2 additionally multiplexes streams over one pooled connection."
      />

      <ExerciseCard
        title="Offline-first caching interceptor"
        description="Write a network interceptor that, when the device is offline (no connectivity), rewrites the request Cache-Control to FORCE_CACHE so the app serves cached responses instead of failing. Use ConnectivityManager to detect offline state."
        difficulty="Advanced"
        solution={`lass OfflineCacheInterceptor(private val cm: ConnectivityManager) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        var request = chain.request()
        if (!isOnline(cm)) {
            request = request.newBuilder()
                .cacheControl(CacheControl.FORCE_CACHE)
                .build()
        }
        return chain.proceed(request)
    }
    private fun isOnline(cm: ConnectivityManager): Boolean {
        val n = cm.activeNetwork ?: return false
        return cm.getNetworkCapabilities(n)
            ?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
    }
}
// Add with .addNetworkInterceptor(OfflineCacheInterceptor(cm))`}
      />

      <h2>Summary</h2>
      <p>
        OkHttp provides connection pooling, interceptors, on-disk caching, and WebSocket support
        over HTTP/1.1 and HTTP/2. A single shared client with well-chosen timeouts and interceptors
        underpins efficient, observable Android networking. Always consume or close the response
        body to preserve connection reuse.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part8/retrofit" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Retrofit
        </Link>
        <Link to="/part8/websockets" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: WebSockets →
        </Link>
      </div>
    </div>
  )
}
