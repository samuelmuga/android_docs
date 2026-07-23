import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function MediaSessionManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>MediaSessionManager</h1>

      <h2>Definition</h2>
      <p>
        MediaSessionManager is a system service that manages media sessions across the
        system. It provides APIs to query active sessions, register callbacks for session
        events, and dispatch media button events to the appropriate session. It is the
        central coordinator for media playback control on Android.
      </p>

      <h2>Purpose</h2>
      <p>
        Android media apps expose playback controls to the system - notification buttons,
        hands-free voice commands, wired and Bluetooth headset buttons, and lock-screen
        controls. MediaSessionManager routes these events to the current active
        MediaSession, allowing seamless control without the app being in the foreground.
      </p>

      <h2>Key Components</h2>
      <ul>
        <li><code>MediaSession</code> - a media app session representing playback state and transport controls</li>
        <li><code>MediaSessionManager</code> - system service to enumerate and observe sessions</li>
        <li><code>PlaybackState</code> - describes the current state of playback</li>
        <li><code>MediaSession.Controller</code> - interface for sending commands to a session</li>
        <li><code>MediaButtonReceiver</code> - optional manifest receiver for hardware media buttons when no session is active</li>
      </ul>

      <Diagram
        title="Media Session Event Delivery"
        chart={`flowchart LR
    A[Hardware Button / Voice / Notification] --> B[MediaSessionManager]
    B -->|getActiveSessions| C[Active Sessions List]
    C -->|route to| D[Top Session]
    D -->|onMediaButtonEvent| E[MediaSession.Callback]
    E -->|update| PS[PlaybackState]
    PS -->|draw| NOT[Notification with Controls]
    PS -->|draw| LS[Lock Screen]
    PS -->|draw| Wear[Wearable]

    style B fill:#06b6d4
    style D fill:#10b981
    style NOT fill:#f59e0b`}
      />

      <h2>MediaSession and PlaybackState</h2>
      <p>
        A <code>MediaSession</code> is created inside a media app and linked to an
        <code>ExoPlayer</code>, <code>MediaPlayer</code>, or custom engine. The session
        holds the current <code>PlaybackState</code>, metadata, queue, and transport
        controls. Setting the session to active makes it visible to the system and other
        apps.
      </p>

      <CodeBlock
        title="Setting Up MediaSession"
        language="kotlin"
        code={`class PlayerManager(private val player: ExoPlayer, private val context: Context) {
    private lateinit var session: MediaSessionCompat

    fun createSession() {
        session = MediaSessionCompat(context, "PlayerSession").apply {
            setFlags(
                MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS or
                MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS
            )
            setPlaybackState(buildState(PlaybackStateCompat.STATE_PLAYING))
            setActive(true)
            setCallback(sessionCallback)
        }
    }

    private fun buildState(state: Int): PlaybackStateCompat {
        val actions = (
            PlaybackStateCompat.ACTION_PLAY or
            PlaybackStateCompat.ACTION_PAUSE or
            PlaybackStateCompat.ACTION_STOP or
            PlaybackStateCompat.ACTION_SKIP_TO_NEXT or
            PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS
        )
        return PlaybackStateCompat.Builder()
            .setState(state, player.currentPosition, player.playbackParameters.speed)
            .setActions(actions)
            .build()
    }

    private val sessionCallback = object : MediaSessionCompat.Callback() {
        override fun onPlay() { player.play() }
        override fun onPause() { player.pause() }
        override fun onStop() { player.stop(); release() }
        override fun onSkipToNext() { /* handle next */ }
        override fun onSkipToPrevious() { /* handle prev */ }
    }
}`}
      />

      <CodeBlock
        language="java"
        java={`public class PlayerManager {
    private MediaSessionCompat session;

    public void createSession(Context context) {
        session = new MediaSessionCompat(context, "PlayerSession");
        session.setFlags(
            MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS |
            MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS
        );
        session.setCallback(new MediaSessionCompat.Callback() {
            @Override public void onPlay() { /* play */ }
            @Override public void onPause() { /* pause */ }
        });
        session.setActive(true);
    }
}`}
      />

      <Callout type="tip" title="Notification Controls">
        Pairing a MediaSession with a <code>MediaStyle</code> notification grants the
        user remote playback controls. Use <code>MediaSessionCompat.setSessionToken()</code>
        with the notification builder to link them, and the system will keep the
        notification synchronized with the active session.
      </Callout>

      <h2>MediaController and System Listeners</h2>
      <p>
        Apps that do not own the session - for example, a car home app or wearable
        companion - use <code>MediaController</code> to observe and control playback on
        another session. The controller is obtained from the session token.
      </p>

      <CodeBlock
        title="Observing External Sessions"
        language="kotlin"
        code={`class SystemObserver(private val context: Context) {
    fun observeSessions() {
        val manager = context.getSystemService(MediaSessionManager::class.java)
        val listener = object : MediaSessionManager.OnActiveSessionsChangedListener {
            override fun onActiveSessionsChanged(controllers: List<MediaController>) {
                controllers.firstOrNull()?.let { controller ->
                    val state = controller.playbackState
                    val metadata = controller.metadata
                    val packageName = controller.packageName
                }
            }
        }
        val component = ComponentName(context, MediaNotificationListener::class.java)
        manager.addOnActiveSessionsChangedListener(listener, component)
    }
}`}
      />

      <h2>Best Practices</h2>
      <ul>
        <li>Call <code>setActive(true)</code> only when your app is in the foreground or playing audio</li>
        <li>Update <code>PlaybackState</code> as soon as the state changes; the notification depends on it</li>
        <li>Always set <code>FLAG_HANDLES_TRANSPORT_CONTROLS</code> so the system knows your session handles commands</li>
        <li>Release the session in <code>onStop()</code> and reacquire it in <code>onStart()</code></li>
        <li>Use <code>MediaSessionCompat</code> for backward-compatible behavior across API levels</li>
        <li>Handle both playing and non-playing states to prevent stale notifications</li>
      </ul>

      <QuizCard
        question="Which flag is required for a MediaSession to receive transport controls?"
        options={['FLAG_HANDLES_MEDIA_BUTTONS', 'FLAG_HANDLES_TRANSPORT_CONTROLS', 'FLAG_HANDLES_QUEUE_COMMANDS', 'FLAG_HANDLES_QUEUE_NEWS']}
        correctIndex={1}
        explanation="FLAG_HANDLES_TRANSPORT_CONTROLS declares that this session handles play, pause, skip, and seek commands. FLAG_HANDLES_MEDIA_BUTTONS is also typically set for hardware button support."
      />

      <ExerciseCard
        title="Notification-linked Player"
        description="Create a foreground service with an ExoPlayer-backed MediaSession. Post a MediaStyle notification whose actions mirror the PlaybackState. When the user taps pause on the notification, the player should pause and the state should update."
        difficulty="Advanced"
        solution={`class PlayerService : Service() {
    private lateinit var mediaSession: MediaSessionCompat
    private lateinit var player: ExoPlayer

    override fun onCreate() {
        super.onCreate()
        mediaSession = MediaSessionCompat(this, "PlayerService").apply {
            setFlags(FLAG_HANDLES_MEDIA_BUTTONS or FLAG_HANDLES_TRANSPORT_CONTROLS)
            setCallback(callback)
            setActive(true)
        }
        player = ExoPlayer.Builder(this).build()
    }

    private val callback = object : MediaSessionCompat.Callback() {
        override fun onPlay() { player.play(); updateState(STATE_PLAYING) }
        override fun onPause() { player.pause(); updateState(STATE_PAUSED) }
    }

    private fun updateState(@PlaybackStateCompat.State state: Int) {
        mediaSession.setPlaybackState(PlaybackStateCompat.Builder()
            .setState(state, player.currentPosition, 1f)
            .setActions(ACTION_PLAY_PAUSE or ACTION_STOP)
            .build()
        )
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        MediaSessionManager coordinates media control across the entire system. Create a
        <code>MediaSession</code> in your playback service, update
        <code>PlaybackState</code> on every state change, and link the session to a
        <code>MediaStyle</code> notification for lock-screen and notification shade controls.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/location-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Location Manager
        </Link>
        <Link to="/part4/nfc-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: NFC Manager →
        </Link>
      </div>
    </div>
  )
}
