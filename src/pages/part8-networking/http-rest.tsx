import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function HTTPandRESTPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>HTTP and REST</h1>

      <h2>Definition</h2>
      <p>
        HTTP (Hypertext Transfer Protocol) is an application-layer protocol that operates over
        a reliable transport (TCP, and on Android by default TLS over TCP for HTTPS). A client
        constructs a request message, transmits it to a server, and the server returns a response
        message. Each exchange is independent: HTTP itself is stateless, meaning the protocol
        does not retain information about previous requests on the connection.
      </p>
      <p>
        REST (Representational State Transfer) is an architectural style described by Roy Fielding.
        A RESTful API exposes a set of resources identified by URIs, and clients manipulate those
        resources using the uniform HTTP method set. The server transfers a representation (JSON,
        XML, or binary) of the resource state rather than the resource itself.
      </p>

      <h2>HTTP Request Structure</h2>
      <p>
        An HTTP request consists of a request line, zero or more header fields, an empty line,
        and an optional message body. The request line contains the method token (GET, POST, etc.),
        the request-target (the path and optional query), and the HTTP-version (HTTP/1.1 or
        HTTP/2). Android's URLConnection and OkHttp both serialize this structure from higher
        level APIs.
      </p>

      <Diagram
        title="HTTP Request/Response Exchange"
        chart={`equenceDiagram
    participant C as Android Client
    participant S as Server
    C->>S: GET /users/42 HTTP/1.1
    Note right of C: Headers: Host, Authorization, Accept
    S-->>C: 200 OK
    Note left of S: Headers: Content-Type, Content-Length
    S-->>C: { "id": 42, "name": "Ada" }
    C->>S: POST /users HTTP/1.1
    C->>S: { "name": "Lin" }
    S-->>C: 201 Created
    S-->>C: Location: /users/43`}
      />

      <h2>HTTP Methods</h2>
      <p>
        HTTP defines a set of methods, each carrying a specified safety and idempotence contract.
        On Android these map directly to Retrofit and OkHttp call definitions.
      </p>
      <ul>
        <li><strong>GET</strong> &mdash; Retrieves a representation. Safe and idempotent. A GET must not have a request body on Android's HttpURLConnection (it is permitted but ignored by many servers).</li>
        <li><strong>POST</strong> &mdash; Submits a representation to be processed by the target resource. Not idempotent. Used for creation or action invocation.</li>
        <li><strong>PUT</strong> &mdash; Replaces the target resource with the request payload. Idempotent: repeating it yields the same end state.</li>
        <li><strong>PATCH</strong> &mdash; Applies a partial modification. Not necessarily idempotent unless the document format guarantees it.</li>
        <li><strong>DELETE</strong> &mdash; Removes the target resource. Idempotent: deleting an already-deleted resource succeeds or reports gone.</li>
        <li><strong>HEAD</strong> &mdash; Identical to GET but the server omits the body. Used to inspect headers (e.g., content length) without transfer cost.</li>
        <li><strong>OPTIONS</strong> &mdash; Describes communication options for the target resource. Drives CORS preflight on the web; rarely issued manually on Android.</li>
      </ul>

      <h2>Status Codes</h2>
      <p>
        The status code is a three-digit integer in the response status line. Classes are defined
        by the first digit.
      </p>
      <ul>
        <li><strong>1xx (Informational)</strong> &mdash; e.g., 100 Continue. Generally handled by the client stack, not application code.</li>
        <li><strong>2xx (Success)</strong> &mdash; 200 OK, 201 Created, 204 No Content.</li>
        <li><strong>3xx (Redirection)</strong> &mdash; 301 Moved Permanently, 302 Found, 304 Not Modified. OkHttp follows redirects by default unless disabled.</li>
        <li><strong>4xx (Client Error)</strong> &mdash; 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests.</li>
        <li><strong>5xx (Server Error)</strong> &mdash; 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout.</li>
      </ul>

      <h2>Request and Response Headers</h2>
      <p>
        Headers are key-value pairs that carry metadata. Relevant headers on Android include
        <code>Content-Type</code> (the media type of the body, e.g. <code>application/json</code>),
        <code>Accept</code> (the media types the client can parse), <code>Authorization</code>
        (credentials, typically a Bearer token), <code>Cache-Control</code> (directives for
        caching), and <code>User-Agent</code> (OkHttp sets its own by default).
      </p>

      <CodeBlock
        title="Inspecting headers with HttpURLConnection"
        language="kotlin"
        kotlin={`al url = URL("https://api.example.com/users/42")
val conn = url.openConnection() as HttpURLConnection
conn.requestMethod = "GET"
conn.setRequestProperty("Accept", "application/json")
conn.setRequestProperty("Authorization", "Bearer \$token")

val code = conn.responseCode
val contentType = conn.getHeaderField("Content-Type")
val body = conn.inputStream.bufferedReader().readText()
conn.disconnect()`}
        java={`RL url = new URL("https://api.example.com/users/42");
HttpURLConnection conn = (HttpURLConnection) url.openConnection();
conn.setRequestMethod("GET");
conn.setRequestProperty("Accept", "application/json");
conn.setRequestProperty("Authorization", "Bearer " + token);

int code = conn.getResponseCode();
String contentType = conn.getHeaderField("Content-Type");
String body = new BufferedReader(
    new InputStreamReader(conn.getInputStream())).readLine();
conn.disconnect();`}
      />

      <Callout type="warning" title="Main-thread network prohibition">
        Android forbids network I/O on the main thread for apps targeting API 11 (Honeycomb) and
        above. Calling <code>getResponseCode()</code> or reading the stream on the UI thread throws
        <code>android.os.NetworkOnMainThreadException</code>. Execute requests on a background
        dispatcher (Kotlin coroutine, OkHttp callback, or Executor).
      </Callout>

      <h2>OkHttp Basics</h2>
      <p>
        OkHttp is the de facto HTTP client on Android. A <code>OkHttpClient</code> holds a
        connection pool, a shared response cache, and a cookie jar. You build a <code>Request</code>
        and enqueue (asynchronous) or execute (synchronous) a <code>Call</code>. Enqueued calls
        invoke callbacks on OkHttp's internal dispatcher thread pool, never the main thread.
      </p>

      <CodeBlock
        title="Synchronous and asynchronous OkHttp calls"
        language="kotlin"
        kotlin={`al client = OkHttpClient()
val request = Request.Builder()
    .url("https://api.example.com/users")
    .header("Accept", "application/json")
    .build()

// Asynchronous
client.newCall(request).enqueue(object : Callback {
    override fun onResponse(call: Call, response: Response) {
        response.use {
            val body = it.body?.string()
            // body available off the main thread
        }
    }
    override fun onFailure(call: Call, e: IOException) { /* network error */ }
})

// Synchronous (must be off the main thread)
val response = client.newCall(request).execute()`}
        java={`kHttpClient client = new OkHttpClient();
Request request = new Request.Builder()
    .url("https://api.example.com/users")
    .header("Accept", "application/json")
    .build();

client.newCall(request).enqueue(new Callback() {
    @Override public void onResponse(Call call, Response response) throws IOException {
        try (ResponseBody body = response.body()) {
            String text = body.string();
        }
    }
    @Override public void onFailure(Call call, IOException e) { }
});`}
      />

      <Diagram
        title="HTTP/2 Multiplexing over a single connection"
        chart={`raph TD
    A[OkHttpClient] --> B[Dispatcher]
    B --> C[ConnectionPool]
    C --> D[Single TCP + TLS connection]
    D --> E[Stream 1: GET /users]
    D --> F[Stream 3: POST /orders]
    D --> G[Stream 5: GET /profile]
    E --> H[Server]
    F --> H
    G --> H`}
      />

      <h2>REST Constraints</h2>
      <p>
        A REST API adheres to: client-server separation, statelessness (each request carries all
        context), cacheability (responses declare themselves cacheable or not), a uniform interface
        (resource identification via URI, manipulation through representations, self-descriptive
        messages, and HATEOAS in the strict form), layered system, and optional code-on-demand.
      </p>

      <h2>Idempotence and Safety</h2>
      <p>
        Safety means the method does not modify server state (GET, HEAD, OPTIONS). Idempotence
        means applying the request multiple times produces the same observable result as a single
        application (GET, PUT, DELETE, HEAD, OPTIONS). Retrofit and OkHttp retry idempotent methods
        on connection failure but do not automatically retry POST/PUT/PATCH by default because of
        side-effect risk.
      </p>

      <CodeBlock
        title="Parsing a JSON response with org.json"
        language="kotlin"
        kotlin={`al json = JSONObject(body)
val id = json.getInt("id")
val name = json.getString("name")
val email = json.optString("email", "")`}
        java={`SONObject json = new JSONObject(body);
int id = json.getInt("id");
String name = json.getString("name");
String email = json.optString("email", "");`}
      />

      <h2>Caching Semantics</h2>
      <p>
        HTTP caching is controlled by <code>Cache-Control</code> response directives such as
        <code>max-age</code>, <code>no-cache</code>, and <code>must-revalidate</code>. OkHttp
        implements the RFC 7234 cache when you install a <code>Cache</code> with a directory and
        maximum size. A <code>304 Not Modified</code> response lets the client reuse a cached entry
        without re-downloading the body.
      </p>

      <QuizCard
        question="Which HTTP method is idempotent but not safe, and is used to fully replace a resource?"
        options={['POST', 'PUT', 'PATCH', 'GET']}
        correctIndex={1}
        explanation="PUT replaces the target resource entirely. It is idempotent (repeating yields the same state) but not safe because it modifies server state. POST is neither safe nor idempotent; PATCH is a partial update and not guaranteed idempotent; GET is both safe and idempotent."
      />

      <QuizCard
        question="What exception is thrown when an app performs a network request on the main thread on Android 3.0+?"
        options={['IOException', 'NetworkOnMainThreadException', 'StrictModeViolation', 'DeadSystemException']}
        correctIndex={1}
        explanation="Android blocks network operations on the main thread and throws NetworkOnMainThreadException for apps targeting API 11+. Use a background thread, coroutine, or OkHttp's enqueue callback."
      />

      <ExerciseCard
        title="Build a typed request function"
        description="Write a Kotlin function that performs a GET to /users/{id}, reads the response body off the main thread using OkHttp, and returns a parsed User data class. Handle non-2xx and IOException separately."
        difficulty="Intermediate"
        solution={`ata class User(val id: Int, val name: String)

suspend fun fetchUser(client: OkHttpClient, id: Int): Result<User> = withContext(Dispatchers.IO) {
    val request = Request.Builder()
        .url("https://api.example.com/users/\$id")
        .build()
    try {
        client.newCall(request).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext Result.failure(
                RuntimeException("HTTP " + resp.code))
            val json = JSONObject(resp.body!!.string())
            Result.success(User(json.getInt("id"), json.getString("name")))
        }
    } catch (e: IOException) {
        Result.failure(e)
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        HTTP is a stateless request/response protocol; REST applies its uniform interface to
        resources. On Android, OkHttp provides the connection management, while method semantics
        (safety and idempotence), status classes, and headers determine correct client behavior.
        All network work must occur off the main thread.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part7/repository" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Repository Pattern
        </Link>
        <Link to="/part8/retrofit" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Retrofit →
        </Link>
      </div>
    </div>
  )
}
