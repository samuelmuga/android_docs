import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function GrpcPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>gRPC</h1>

      <h2>Definition</h2>
      <p>
        gRPC is a high-performance RPC framework built on HTTP/2 and Protocol Buffers. A service is
        defined in a <code>.proto</code> file; the protobuf compiler (<code>protoc</code>) generates
        client and server stubs. On Android, the official <code>io.grpc:grpc-kotlin-stub</code>
        artifacts provide Kotlin coroutine-aware stubs. gRPC uses HTTP/2 multiplexed streams for
        transport and protobuf's binary serialization for compact, typed messages.
      </p>

      <h2>Protocol Buffers</h2>
      <p>
        A <code>.proto</code> schema declares <code>message</code> types with numbered fields and
        <code>service</code> definitions with <code>rpc</code> methods. Each field tag (e.g.,
        <code>int32 id = 1</code>) is fixed in the wire format; removing or reusing a tag breaks
        backward compatibility. Field rules are <code>singular</code>, <code>repeated</code>
        (ordered list), and <code>map</code>. Protbuf encodes numbers as varints and strings with a
        length prefix, producing significantly smaller payloads than JSON.
      </p>

      <CodeBlock
        title="protobuf service definition"
        language="kotlin"
        kotlin={`yntax = "proto3";

package com.example.chat;

message Message {
  string id = 1;
  string body = 2;
  int64 sent_at = 3;
}

message StreamRequest { string room = 1; }

service ChatService {
  rpc Send(Message) returns (Message);
  rpc Subscribe(StreamRequest) returns (stream Message);
}`}
        java={`yntax = "proto3";
package com.example.chat;

message Message {
  string id = 1;
  string body = 2;
  int64 sent_at = 3;
}
service ChatService {
  rpc Send(Message) returns (Message);
  rpc Subscribe(StreamRequest) returns (stream Message);
}`}
      />

      <h2>Four RPC Types</h2>
      <ul>
        <li><strong>Unary</strong> &mdash; single request, single response. Maps to a normal suspend function in Kotlin.</li>
        <li><strong>Server streaming</strong> &mdash; one request, a stream of responses. Returns a <code>Flow&lt;T&gt;</code> in the Kotlin stub.</li>
        <li><strong>Client streaming</strong> &mdash; a stream of requests, one response. Takes a <code>Flow&lt;T&gt;</code> parameter.</li>
        <li><strong>Bidirectional streaming</strong> &mdash; independent streams in both directions, both as <code>Flow</code>.</li>
      </ul>

      <Diagram
        title="gRPC over HTTP/2 stream"
        chart={`equenceDiagram
    participant C as Android Client
    participant H as HTTP/2 Stream
    participant S as gRPC Server
    C->>H: HEADERS (POST /chat.ChatService/Send)
    C->>H: DATA (protobuf Message)
    H->>S: decoded request
    S-->>H: HEADERS (200, grpc-status)
    S-->>H: DATA (protobuf Message)
    S-->>H: END_STREAM`}
      />

      <h2>Android Integration</h2>
      <p>
        A <code>ManagedChannel</code> is the client's connection to the server, built with
        <code>Grpc.newChannelBuilder(target, OkHttpChannelBuilder)</code> or the bundled
        <code>AndroidChannelBuilder</code> which configures TLS and threading for Android. Use
        <code>plaintext()</code> only for local debugging. Channels are heavyweight; create one and
        reuse it for the process lifetime, then <code>shutdown()</code> on exit. Coroutine stubs
        wrap the channel: <code>ChatServiceCoroutineStub(channel)</code>.
      </p>

      <CodeBlock
        title="Building a gRPC channel and stub"
        language="kotlin"
        kotlin={`al channel = AndroidChannelBuilder
    .forAddress("chat.example.com", 443)
    .context(applicationContext)
    .build()

val stub = ChatServiceCoroutineStub(channel)

// Unary
suspend fun send(msg: Message): Message = stub.send(msg)

// Server streaming into a Flow
fun subscribe(room: String): Flow<Message> =
    stub.subscribe(StreamRequest.newBuilder().setRoom(room).build())`}
        java={`anagedChannel channel = ManagedChannelBuilder
    .forAddress("chat.example.com", 443)
    .useTransportSecurity()
    .build();
ChatServiceGrpc.ChatServiceBlockingStub stub =
    ChatServiceGrpc.newBlockingStub(channel);`}
      />

      <h2>Streaming with Flow</h2>
      <p>
        Server-streaming RPCs collect a potentially infinite sequence of messages. The Kotlin stub
        returns a <code>Flow</code> that emits each decoded protobuf message as it arrives on the
        HTTP/2 stream. Collect it inside a coroutine scope tied to the UI (e.g.,
        <code>viewModelScope</code>); cancelling the collection cancels the underlying stream and
        sends a <code>RST_STREAM</code> with <code>grpc-cancel</code>.
      </p>

      <CodeBlock
        title="Collecting a server stream"
        language="kotlin"
        kotlin={`iewModelScope.launch {
    try {
        stub.subscribe(req).collect { msg ->
            _messages.update { it + msg }
        }
    } catch (e: StatusException) {
        when (e.status.code) {
            Status.Code.UNAVAILABLE -> retry()
            else -> report(e)
        }
    }
}`}
        java={`tub.subscribe(req, new StreamObserver<Message>() {
    @Override public void onNext(Message m) { }
    @Override public void onError(Throwable t) { }
    @Override public void onCompleted() { }
});`}
      />

      <h2>Status and Deadlines</h2>
      <p>
        gRPC errors use a <code>Status</code> code carried in the <code>grpc-status</code> trailer
        (e.g., <code>UNAUTHENTICATED</code>, <code>UNAVAILABLE</code>, <code>DEADLINE_EXCEEDED</code>).
        A <code>deadline</code> (absolute timeout) is propagated with the call and enforced at every
        hop; unlike an HTTP read timeout, it is part of the RPC contract and cancels in-flight work.
        Metadata (binary key-value headers) carries auth tokens via
        <code>Metadata</code> + <code>ClientInterceptors</code>.
      </p>

      <CodeBlock
        title="Deadline and auth metadata"
        language="kotlin"
        kotlin={`al metadata = Metadata().apply {
    put(Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER), "Bearer \$token")
}
val intercepted = ClientInterceptors.intercept(
    stub.withDeadlineAfter(5, TimeUnit.SECONDS),
    MetadataUtils.newAttachHeadersInterceptor(metadata)
)`}
        java={`etadata meta = new Metadata();
meta.put(Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER), "Bearer " + token);
ChatServiceBlockingStub s = MetadataUtils.attachHeaders(stub, meta);`}
      />

      <Diagram
        title="gRPC call lifecycle with cancellation"
        chart={`tateDiagram-v2
    [*] --> Active
    Active --> Active: stream messages
    Active --> Completed: onCompleted
    Active --> Error: StatusException
    Active --> Cancelled: scope cancelled
    Completed --> [*]
    Error --> [*]
    Cancelled --> [*]`}
      />

      <Callout type="important" title="Channel lifecycle">
        Never create a ManagedChannel per request. Channels maintain HTTP/2 connections and a
        scheduler thread pool. Construct one shared channel at the application scope and call
        <code>shutdown()</code>/<code>awaitTermination()</code> during process death. Leaking
        channels keeps threads and sockets open.
      </Callout>

      <QuizCard
        question="Which transport and serialization does gRPC use by default?"
        options={['HTTP/1.1 and JSON', 'HTTP/2 and Protocol Buffers', 'WebSocket and XML', 'TCP raw and CBOR']}
        correctIndex={1}
        explanation="gRPC is defined over HTTP/2 (for multiplexing, flow control, and trailers) with Protocol Buffers as the interface definition and binary wire format. This yields smaller payloads than JSON/HTTP."
      />

      <QuizCard
        question="How does a server-streaming RPC map to the Kotlin gRPC stub?"
        options={['suspend fun returning a single value', 'Flow<T> return type', 'List<T>', 'CompletableDeferred<T>']}
        correctIndex={1}
        explanation="The Kotlin coroutine stub models server streaming as a Flow<T> that emits each message as it arrives; collecting it on a scoped coroutine cancels the stream when the scope is cancelled."
      />

      <ExerciseCard
        title="Bidirectional chat stream"
        description="Define a bidirectional rpc Chat(stream Message) returns (stream Message) in protobuf, generate stubs, and implement a ViewModel that sends outgoing user messages as a Flow while collecting incoming messages into a StateFlow, cancelling both when the screen leaves."
        difficulty="Advanced"
        solution={`un chat(outgoing: Flow<Message>): Flow<Message> = stub.chat(outgoing)

viewModelScope.launch {
    chat(uiMessages).collect { _incoming.value = _incoming.value + it }
}
// uiMessages is a MutableSharedFlow fed by the send box; leaving the screen
// cancels viewModelScope, closing the stream.`}
      />

      <h2>Summary</h2>
      <p>
        gRPC uses HTTP/2 and protobuf to deliver typed, compact, multiplexed RPC. The Kotlin stubs
        expose unary calls as suspend functions and streaming calls as Flows, integrating cleanly
        with coroutines. A single long-lived ManagedChannel, deadlines, and metadata complete a
        production Android integration.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part8/websockets" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: WebSockets
        </Link>
        <Link to="/part9/room" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Room →
        </Link>
      </div>
    </div>
  )
}
