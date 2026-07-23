import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ChatAppPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Chat Application Project</h1>

      <h2>Definition</h2>
      <p>
        A chat application demonstrates real-time bidirectional communication, persistent
        storage, and responsive UI updates. This project combines Firebase Cloud Messaging,
        Firebase Cloud Firestore, Room for local caching, and Jetpack Compose for the UI layer.
      </p>

      <h2>Purpose</h2>
      <p>
        Real-time chat is one of the most demanding mobile experiences. It requires low-latency
        message delivery, offline resilience, and smooth scrolling through long conversation
        histories. Building a chat app teaches state synchronization, push notifications,
        reactive architecture, and data consistency across local and remote sources.
      </p>

      <Diagram
        title="Chat App Architecture"
        chart={`flowchart TD
    UI[Compose UI] -->|observes| VM[ChatViewModel]
    VM -->|executes| UC[ChatUseCase]
    UC -->|calls| REPO[ChatRepository]
    REPO -->|remote| FS[Firestore Realtime]
    REPO -->|local| ROOM[Room Database]
    FS -->|push| FCM[Firebase Cloud Messaging]
    FCM -->|notification| DEV[Device]
    DEV -->|updates| UI
    ROOM -->|cached messages| REPO

    style UI fill:#06b6d4
    style VM fill:#f59e0b
    style REPO fill:#10b981
    style FS fill:#8b5cf6`}
      />

      <h2>Message Model</h2>
      <p>
        The core data model represents a <code>Message</code> entity. Each message contains an
        ID, sender ID, receiver ID, text content, timestamp, and read status. In Room, the
        entity is annotated with <code>@Entity</code> and indexed by conversation ID and
        timestamp for efficient queries. In Firestore, the message is stored as a document
        under a <code>conversations/{conversationId}/messages/{messageId}</code> subcollection.
      </p>

      <CodeBlock
        title="Message Entity and Domain Model"
        language="kotlin"
        code={`import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.Index

@Entity(tableName = "messages", indices = [Index("conversationId", "timestamp")])
data class MessageEntity(
    @PrimaryKey val messageId: String,
    val conversationId: String,
    val senderId: String,
    val receiverId: String,
    val content: String,
    val timestamp: Long,
    val isRead: Boolean
)

data class Message(
    val messageId: String,
    val senderId: String,
    val content: String,
    val timestamp: Long,
    val isRead: Boolean
)`}
      />

      <h2>Firestore Real-Time Listeners</h2>
      <p>
        Firestore provides real-time listeners via <code>addSnapshotListener</code>. When a
        message is added to a conversation, Firestore pushes the update to all subscribed
        clients. The repository maps Firestore snapshots to domain models and inserts them into
        Room for offline access. Using Kotlin Coroutines <code>callbackFlow</code> converts the
        listener-based API into a cold stream.
      </p>

      <CodeBlock
        title="Firestore Real-Time Listener"
        language="kotlin"
        code={`class FirestoreChatDataSource(
    private val firestore: FirebaseFirestore
) {
    fun listenForMessages(conversationId: String): Flow<List<Message>> = callbackFlow {
        val listener = firestore.collection("conversations")
            .document(conversationId)
            .collection("messages")
            .orderBy("timestamp", Query.Direction.ASCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                val messages = snapshot?.documents?.map { doc ->
                    Message(
                        messageId = doc.id,
                        senderId = doc.getString("senderId") ?: "",
                        content = doc.getString("content") ?: "",
                        timestamp = doc.getLong("timestamp") ?: 0L,
                        isRead = doc.getBoolean("isRead") ?: false
                    )
                } ?: emptyList()
                trySend(messages)
            }

        awaitClose { listener.remove() }
    }
}`}
      />

      <h2>Offline Sync</h2>
      <p>
        Offline sync ensures the chat experience is resilient to connectivity loss. Outgoing
        messages are inserted into Room with a pending state. The repository monitors
        connectivity and flushes pending messages to Firestore when the network returns. Incoming
        messages from the Firestore listener are cached in Room immediately, making them
        available offline.
      </p>

      <CodeBlock
        title="Repository with Offline-First Pattern"
        language="kotlin"
        code={`class ChatRepository(
    private val localSource: ChatDao,
    private val remoteSource: FirestoreChatDataSource,
    private val connectivity: ConnectivityMonitoringRepository
) : ChatRepository {
    override suspend fun sendMessage(message: Message) {
        localSource.insertMessage(message.toEntity(isPending = true))
        if (connectivity.isConnected()) {
            remoteSource.sendMessage(message)
            localSource.markAsSent(message.id)
        }
    }

    fun observeMessages(conversationId: String): Flow<List<Message>> =
        remoteSource.listenForMessages(conversationId)
            .catch { e -> emit(localSource.getMessages(conversationId)) }
            .onEach { messages -> localSource.insertAll(messages.map { it.toEntity() }) }
}`}
      />

      <h2>Firebase Cloud Messaging</h2>
      <p>
        Firebase Cloud Messaging (FCM) delivers push notifications when the app is backgrounded.
        A high-importance notification channel displays the message preview. When the user taps
        the notification, the app navigates to the conversation screen. The service must handle
        both notification and data payloads correctly to support foreground message display.
      </p>

      <CodeBlock
        title="FCM Service Implementation"
        language="kotlin"
        code={`class ChatFirebaseMessagingService : FirebaseMessagingService() {
    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)

        val data = message.data
        val conversationId = data["conversationId"] ?: return
        val senderName = data["senderName"] ?: "New Message"

        val intent = Intent(this, ChatActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            putExtra("conversationId", conversationId)
        }

        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_message)
            .setContentTitle(senderName)
            .setContentText(message.data["content"])
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .build()

        NotificationManagerCompat.from(this).notify(conversationId.hashCode(), notification)
    }
}`}
      />

      <Callout type="warning" title="Firestore Indexes">
        Realtime Firestore queries require composite indexes for ordered subcollection queries.
        Run the app in debug mode and click the index link in the Logcat error to automatically
        create the required index in the Firebase console.
      </Callout>

      <QuizCard
        question="What does Flow emit in the Firestore real-time listener example?"
        options={['A single Message object', 'A list of messages emitted on every snapshot update', 'A notification token', 'A Boolean connectivity state']}
        correctIndex={1}
        explanation="The callbackFlow emits the full list of messages every time the Firestore snapshot listener receives an update, keeping the UI synchronized with the latest state."
      />

      <QuizCard
        question="Why should messages be inserted into Room before uploading to Firestore?"
        options={['To save storage space', 'To guarantee offline availability and consistent ordering', 'To reduce Firestore costs', 'To encrypt data before sending']}
        correctIndex={1}
        explanation="Inserting into Room first ensures the message is available in the local cache, displayed immediately, and survives app restarts or connectivity drops before the network upload completes."
      />

      <ExerciseCard
        title="Add Chat Search"
        description="Implement a search feature that filters messages by content using Room full-text search (FTS). Add a SearchView to the ChatScreen that queries the local database and highlights matching messages."
        difficulty="Intermediate"
        solution={`// Room Entity with FTS
@Entity(database = "chat_database", tableName = "messages_fts")
data class MessageFts(@PrimaryKey val messageId: String, val content: String)

// Search query
@Query("SELECT * FROM messages_fts WHERE content MATCH :query")
fun searchMessages(query: String): Flow<List<MessageEntity>>`}
      />

      <ExerciseCard
        title="Message Reactions"
        description="Extend the Message model to support emoji reactions. Each message can have multiple Reaction entries. Display reaction counts under messages and allow users to add or remove reactions."
        difficulty="Advanced"
        solution={`data class Reaction(
    val emoji: String,
    val userId: String,
    val timestamp: Long
)

data class Message(
    ...
    val reactions: List<Reaction> = emptyList()
)`}
      />

      <h2>Summary</h2>
      <p>
        A chat application requires real-time data synchronization, offline resilience, and
        responsive UI. Firestore provides real-time listeners and cloud storage, FCM handles
        push notifications, Room caches messages for offline access, and Compose renders the
        conversation interface reactively. Reliable chat systems defer network uploads until
        connectivity is confirmed, persist pending messages locally, and expose user-facing
        states for pending, sent, and failed messages.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part14/weather-app" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Weather App
        </Link>
        <Link to="/part14/ecommerce-app" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: E-Commerce App →
        </Link>
      </div>
    </div>
  )
}
