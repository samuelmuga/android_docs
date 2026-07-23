import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AudioManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>AudioManager</h1>

      <h2>Definition</h2>
      <p>
        AudioManager is a system service that provides access to volume control and
        ringer mode management. It regulates audio stream volumes, handles audio focus
        requests for cooperative playback, and exposes audio device connection callbacks.
      </p>

      <h2>Purpose</h2>
      <p>
        AudioManager centralizes audio policy. It enforces per-stream volume limits,
        notifies apps of audio focus changes, and tracks connected audio devices. Apps
        should request audio focus before playing sound and restore the previous state
        when playback stops.
      </p>

      <h2>Audio Streams</h2>

      <p>
        Android audio is organized into streams. Each stream has an independent volume
        controlled by hardware keys or system UI. Common streams include:
      </p>

      <ul>
        <li><strong>STREAM_VOICE_CALL</strong> &mdash; Telephony calls</li>
        <li><strong>STREAM_MUSIC</strong> &mdash; Music, video, games</li>
        <li><strong>STREAM_RING</strong> &mdash; Ringtone</li>
        <li><strong>STREAM_ALARM</strong> &mdash; Alarms</li>
        <li><strong>STREAM_NOTIFICATION</strong> &mdash; Notification sounds</li>
        <li><strong>STREAM_SYSTEM</strong> &mdash; System clicks and feedback</li>
        <li><strong>STREAM_ACCESSIBILITY</strong> &mdash; Accessibility prompts</li>
      </ul>

      <h2>Ringer Modes</h2>

      <ul>
        <li><strong>MODE_NORMAL</strong> &mdash; Ringer volume follows setting; notifications audible.</li>
        <li><strong>MODE_SILENT</strong> &mdash; Ringer and notification volume are silenced; alarms still audible.</li>
        <li><strong>MODE_VIBRATE</strong> &mdash; Ringer and notification volume silenced; device vibrates.</li>
        <li><strong>MODE_IN_CALL</strong> &mdash; During active voice calls; volume keys control call stream.</li>
      </ul>

      <Diagram
        title="Audio Streams and Ringer Modes"
        chart={`flowchart LR
    A[AudioManager] --> B{Mode}
    
    B -->|MODE_NORMAL| C[STREAM_RING + STREAM_NOTIFICATION + STREAM_SYSTEM obey volume]
    B -->|MODE_SILENT| D[STREAM_RING = 0 /\nSTREAM_NOTIFICATION = 0]
    B -->|MODE_VIBRATE| E[STREAM_RING = 0 /\nVibration on]
    B -->|MODE_IN_CALL| F[Volume keys control STREAM_VOICE_CALL]

    G[Volume Key Press] --> H{Stream Focus}
    H -->|Music| I[Music Volume]
    H -->|Call| J[Voice Call Volume]
    
    style A fill:#06b6d4
    style B fill:#f59e0b`}
      />

      <h2>Kotlin Example: Volume Control</h2>

      <CodeBlock
        title="Managing Volume Streams"
        language="kotlin"
        code={`import android.content.Context
import android.media.AudioManager

class VolumeController(private val context: Context) {
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    fun getCurrentVolume(streamType: Int): Int {
        return audioManager.getStreamVolume(streamType)
    }

    fun setVolume(streamType: Int, index: Int, flags: Int = 0) {
        audioManager.setStreamVolume(streamType, index, flags)
    }

    fun adjustVolume(direction: Int) {
        audioManager.adjustStreamVolume(
            AudioManager.STREAM_MUSIC,
            direction,
            AudioManager.FLAG_SHOW_UI
        )
    }

    fun isMuted(streamType: Int): Boolean {
        return audioManager.isStreamMute(streamType)
    }
}`}
      />

      <h2>Kotlin Example: Audio Focus</h2>

      <CodeBlock
        title="Audio Focus Management"
        language="kotlin"
        code={`import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager

class AudioFocusHelper(private val context: Context) {
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    fun requestFocus(onFocusLost: () -> Unit): AudioFocusRequest {
        val attributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build()

        val focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener { focusChange ->
                when (focusChange) {
                    AudioManager.AUDIOFOCUS_LOSS_TRANSIENT,
                    AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK -> {
                        // Pause or duck audio
                    }
                    AudioManager.AUDIOFOCUS_GAIN -> {
                        // Resume full volume
                    }
                    AudioManager.AUDIOFOCUS_LOSS -> {
                        // Another app took focus permanently
                        onFocusLost()
                    }
                }
            }
            .build()

        audioManager.requestAudioFocus(focusRequest)
        return focusRequest
    }

    fun abandonFocus(request: AudioFocusRequest) {
        audioManager.abandonAudioFocusRequest(request)
    }
}`}
      />

      <h2>Kotlin Example: Audio Device Callback</h2>

      <CodeBlock
        title="Registering AudioDeviceCallback"
        language="kotlin"
        code={`import android.content.Context
import android.media.AudioDeviceCallback
import android.media.AudioManager
import android.media.AudioDeviceInfo

class AudioDeviceMonitor(private val context: Context) {
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    private val deviceCallback = object : AudioDeviceCallback() {
        override fun onAudioDevicesAdded(addedDevices: Array<out AudioDeviceInfo>) {
            addedDevices.forEach { device ->
                val type = when {
                    device.type == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP -> "Bluetooth A2DP"
                    device.type == AudioDeviceInfo.TYPE_HEADSET -> "Wired headset"
                    device.type == AudioDeviceInfo.TYPE_USB_HEADSET -> "USB headset"
                    else -> "Other"
                }
                // Route audio to new device
            }
        }

        override fun onAudioDevicesRemoved(removedDevices: Array<out AudioDeviceInfo>) {
            // Fallback to speaker if device disconnected
        }
    }

    fun startMonitoring() {
        audioManager.registerAudioDeviceCallback(deviceCallback, null)
    }

    fun stopMonitoring() {
        audioManager.unregisterAudioDeviceCallback(deviceCallback)
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`import android.content.Context;
import android.media.AudioManager;
import android.media.AudioFocusRequest;
import android.media.AudioAttributes;

public class AudioController {
    private final AudioManager audioManager;

    public AudioController(Context context) {
        this.audioManager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
    }

    public int getStreamVolume(int streamType) {
        return audioManager.getStreamVolume(streamType);
    }

    public void setStreamVolume(int streamType, int index, int flags) {
        audioManager.setStreamVolume(streamType, index, flags);
    }

    public boolean requestAudioFocus(AudioManager.OnAudioFocusChangeListener listener) {
        AudioAttributes attributes = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build();

        AudioFocusRequest focusRequest = new AudioFocusRequest.Builder(
            AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener(listener)
            .build();

        return audioManager.requestAudioFocus(focusRequest)
            == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }
}`}
      />

      <QuizCard
        question="Which AudioManager API should you use to request audio focus on Android 8.0 (API 26) and above?"
        options={['requestAudioFocus()', 'requestAudioFocus(AudioFocusRequest)', 'abandonAudioFocus()', 'adjustStreamVolume()']}
        correctIndex={1}
        explanation="The AudioFocusRequest.Builder API is preferred on API 26+ because it includes AudioAttributes and supports ducking behavior. The deprecated requestAudioFocus(OnAudioFocusChangeListener) still works but is less expressive."
      />

      <ExerciseCard
        title="Media Player Focus Controller"
        description="Implement a media player wrapper that automatically requests audio focus on play, pauses playback on focus loss, and releases focus on stop. The wrapper should also handle headset unplug events."
        difficulty="Intermediate"
        solution={`class MediaPlayerWrapper(private val context: Context) {
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private var focusRequest: AudioFocusRequest? = null

    fun play() {
        focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            )
            .setOnAudioFocusChangeListener { change ->
                if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT ||
                    change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
                    mediaPlayer.pause()
                } else if (change == AudioManager.AUDIOFOCUS_GAIN) {
                    mediaPlayer.start()
                }
            }
            .build()

        val result = audioManager.requestAudioFocus(focusRequest!!)
        if (result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            mediaPlayer.start()
        }
    }

    fun stop() {
        mediaPlayer.stop()
        focusRequest?.let { audioManager.abandonAudioFocusRequest(it) }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        AudioManager manages stream volumes, ringer modes, audio focus, and device
        connections. Request focus before playing audio and use
        <code>AudioFocusRequest.Builder</code> on API 26+ for proper attribute-aware
        behavior. Monitor <code>AudioDeviceCallback</code> to react to wired and wireless
        device changes.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/alarm-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: AlarmManager
        </Link>
        <Link to="/part4/battery-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: BatteryManager →
        </Link>
      </div>
    </div>
  )
}
