import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WebSocketsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>WebSockets</h1>

      <h2>Definition</h2>
      <p>
        WebSocket is a protocol (RFC 6455) that provides full-duplex, bidirectional communication
        over a single long-lived TCP connection. It begins as an HTTP request carrying the
        <code>Upgrade: websocket</code> and <code>Connection: Upgrade</code> headers; the server
        responds with status <code>101 Switching Protocols</code> to complete the handshake. After
        that, both peers send frames independently without the request/response pairing of HTTP.
      </p>

      <h2>Why WebSockets</h2>
      <p>
        HTTP polling wastes bandwidth and adds latency because the client must repeatedly ask for
        data. Server-Sent Events allow one-way server push over HTTP. WebSocket enables low-latency
        two-way messaging where either side can transmit at any time, which is required for chat,
        live feeds, multiplayer games, and trading tickers.
      </p>

      <Diagram
        title="HTTP upgrade to WebSocket"
        chart={`sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: GET /feed HTTP/1.1
    Note right of C: Upgrade: websocket<br/>Sec-WebSocket-Key: <base64>
    S-->>C: 101 Switching Protocols
    Note left of S: Sec-WebSocket-Accept
    C->>S: text frame {"msg":"hi"}
    S-->>C: text frame {"msg":"ack"}
    S-->>C: text frame {"tick": 42}
    C->>S: close frame`}
      />

      <h2>Frame Structure</h2>
      <p>
        WebSocket data is exchanged in frames. Each frame has an opcode identifying the payload
        type: <code>0x1</code> for UTF-8 text, <code>0x2</code> for binary, <code>0x8</code> for a
        close control frame, <code>0x9</code> for ping, and <code>0xA</code> for pong. Frames may be
        fragmented; the client and server reassemble fragments into a complete message. Payloads
        under 126 bytes encode length in one byte; larger payloads use an extended length field. The
        client masks its frames with a random 32-bit key; servers must not mask their frames.
      </p>

      <h2>OkHttp WebSocket API</h2>
      <p>
        On Android the idiomatic implementation uses <code>OkHttpClient.newWebSocket(request,
        listener)</code>. The <code>WebSocketListener</code> callbacks run on a dedicated OkHttp
        thread, so any UI mutation must be posted to the main thread (e.g., via
        <code>runOnUiThread</code>, a <code>Handler</code>, or a coroutine
        <code>Dispatchers.Main</code>). Sending is synchronous on the <code>WebSocket</code> object
        and is safe to call from any thread.
      </p>

      <CodeBlock
        title="Chat WebSocket with reconnection"
        language="kotlin"
        kotlin={`class ChatSocket(
    private val client: OkHttpClient,
    private val scope: CoroutineScope
) {
    private var socket: WebSocket? = null
    private val _messages = MutableSharedFlow<String>()
    val messages = _messages.asSharedFlow()

    fun connect() {
        val req = Request.Builder().url("wss://chat.example.com/room/7").build()
        socket = client.newWebSocket(req, object : WebSocketListener() {
            override fun onOpen(ws: WebSocket, response: Response) {
                ws.send({"type":"join"})
            }
            override fun onMessage(ws: WebSocket, text: String) {
                scope.launch { _messages.emit(text) }
            }
            override fun onFailure(ws: WebSocket, t: Throwable, r: Response?) {
                scope.launch { delay(3000); connect() }
            }
            override fun onClosed(ws: WebSocket, code: Int, reason: String) { }
        })
    }

    fun send(text: String) = socket?.send(text)
    fun disconnect() = socket?.close(1000, "bye")
}`}
        java={`public class ChatSocket {
    private final OkHttpClient client;
    private WebSocket socket;

    public ChatSocket(OkHttpClient client) { this.client = client; }

    public void connect() {
        Request req = new Request.Builder().url("wss://chat.example.com/room/7").build();
        socket = client.newWebSocket(req, new WebSocketListener() {
            @Override public void onOpen(WebSocket ws, Response r) {
                ws.send({"type":"join"});
            }
            @Override public void onMessage(WebSocket ws, String text) {
                // post to UI thread
            }
            @Override public void onFailure(WebSocket ws, Throwable t, Response r) { }
        });
    }
    public void send(String text) { if (socket != null) socket.send(text); }
    public void disconnect() { if (socket != null) socket.close(1000, "bye"); }
}`}
      />

      <h2>Message Framing and Binary</h2>
      <p>
        Text messages are UTF-8 strings; binary messages are <code>ByteString</code> buffers, useful
        for protobuf or raw bytes. OkHttp buffers an inbound message until the final fragment before
        invoking <code>onMessage</code>, so you always receive a complete message. Sending large
        payloads is buffered in memory by OkHttp; for very large transfers, send in application-level
        chunks as separate messages.
      </p>

      <CodeBlock
        title="Sending and receiving binary frames"
        language="kotlin"
        kotlin={`// Send binary
val bytes = byteArrayOf(1, 2, 3, 4)
socket?.send(ByteString.of(*bytes))

// Receive binary
val listener = object : WebSocketListener() {
    override fun onMessage(ws: WebSocket, bytes: ByteString) {
        val data = bytes.toByteArray()
    }
}`}
        java={`ByteString bytes = ByteString.of(1, 2, 3, 4);
socket.send(bytes);`}
      />

      <h2>Close Handshake</h2>
      <p>
        A clean shutdown uses <code>close(code, reason)</code>. The code is a 1000-4999 integer;
        <code>1000</code> means normal closure, <code>1001</code> endpoint going away,
        <code>1003</code> unsupported data. The peer receives <code>onClosing</code> and should echo
        a close; OkHttp then calls <code>onClosed</code>. <code>cancel()</code> abruptly terminates
        and fires <code>onFailure</code>. Always close to let the server free resources.
      </p>

      <Diagram
        title="Listener callback dispatch"
        chart={`flowchart TD
    A[OkHttp internal thread] --> B[onOpen]
    A --> C[onMessage text/binary]
    A --> D[onClosing]
    D --> E[echo close]
    E --> F[onClosed]
    A --> G[onFailure]
    B -. post .-> H[Main thread UI]
    C -. post .-> H`}
      />

      <Callout type="warning" title="Keep-alive and network switches">
        Mobile networks drop idle TCP connections aggressively, and switching between Wi-Fi and
        cellular silently breaks the socket. Implement an application-level ping/pong (every 30s)
        and reconnect on onFailure. Listen for connectivity changes via ConnectivityManager to
        trigger immediate reconnection.
      </Callout>

      <QuizCard
        question="What HTTP status code completes the WebSocket handshake?"
        options={['200 OK', '101 Switching Protocols', '301 Moved', '426 Upgrade Required']}
        correctIndex={1}
        explanation="The server replies with 101 Switching Protocols after validating the Sec-WebSocket-Key, upgrading the TCP connection from HTTP to the WebSocket framing protocol."
      />

      <QuizCard
        question="On which thread are OkHttp WebSocketListener callbacks invoked?"
        options={['The main/UI thread', 'A dedicated OkHttp thread', 'The calling thread', 'A binder thread']}
        correctIndex={1}
        explanation="WebSocketListener callbacks run on an OkHttp-managed thread. Mutating UI directly there would throw or cause jank; marshal to Dispatchers.Main / runOnUiThread first."
      />

      <ExerciseCard
        title="Heartbeat and backoff"
        description="Extend the chat socket to send a text ping frame every 30 seconds using a coroutine ticker, and implement exponential backoff on onFailure (1s, 2s, 4s, capped at 30s) before reconnecting. Stop reconnecting when the user logs out."
        difficulty="Advanced"
        solution={`fun connect() {
    // as before, but in onFailure:
    override fun onFailure(ws: WebSocket, t: Throwable, r: Response?) {
        if (closedByUser) return
        val delay = (1000L * (1 shl attempt)).coerceAtMost(30000L)
        attempt++
        scope.launch { delay(delay); connect() }
    }
}
// heartbeat
scope.launch {
    while (isActive) {
        delay(30_000)
        socket?.send({"type":"ping"})
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        WebSockets upgrade an HTTP connection to a persistent full-duplex channel using the 101
        handshake and frame-based messaging. On Android, OkHttp's WebSocket/WebSocketListener pair
        provides the implementation, with callbacks on a background thread requiring main-thread
        marshalling, heartbeat, and reconnect logic for reliable mobile operation.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part8/okhttp" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: OkHttp
        </Link>
        <Link to="/part8/grpc" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: gRPC →
        </Link>
      </div>
    </div>
  )
}
