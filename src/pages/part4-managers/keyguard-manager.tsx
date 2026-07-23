import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function KeyguardManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>KeyguardManager</h1>

      <h2>Definition</h2>
      <p>
        KeyguardManager is a system service that provides access to the lock screen
        (keyguard) functionality. It enables apps to check lock status, request user
        authentication, and temporarily disable the keyguard when appropriate security
        conditions are met.
      </p>

      <h2>Purpose</h2>
      <p>
        The keyguard secures the device when it is idle. KeyguardManager allows
        applications to integrate with this security layer by confirming device
        credentials, dismissing the keyguard in supported scenarios, and verifying
        whether a secure lock method (PIN, pattern, password, or biometric) is enrolled.
      </p>

      <h2>Keyguard States</h2>

      <ul>
        <li><code>inKeyguardRestrictedInputMode()</code> — returns true if the keyguard is active</li>
        <li><code>isDeviceSecure()</code> — true if a PIN, pattern, password, or biometric is set</li>
        <li><code>isKeyguardLocked()</code> — true if the lock screen is currently shown</li>
        <li><code>isKeyguardSecure()</code> — true if a secure lock method (not None or Swipe) is enabled</li>
      </ul>

      <h2>Confirming Device Credentials</h2>

      <p>
        The most common secure integration is requesting the user authenticate before
        accessing sensitive content. <code>createConfirmDeviceCredentialIntent()</code>
        launches the system lock screen UI. If the user authenticates successfully,
        <code>RESULT_OK</code> is returned to the launching activity.
      </p>

      <Diagram
        title="Device Credential Confirmation Flow"
        chart={`sequenceDiagram
    participant App
    participant KM[KeyguardManager]
    participant System[Lock Screen UI]
    participant User
    
    App->>KM: createConfirmDeviceCredentialIntent(title, description)
    KM-->>App: Intent
    App->>System: startActivityForResult(intent)
    System->>User: Show PIN/Pattern/Password prompt
    User->>System: Enter credential / Biometric
    alt Success
        System-->>App: RESULT_OK
    else Failure
        System-->>App: RESULT_CANCELED
    end`}
      />

      <CodeBlock
        title="Confirm Device Credentials"
        language="kotlin"
        code={`class SecureActivity : AppCompatActivity() {
    private lateinit var keyguardManager: KeyguardManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        keyguardManager = getSystemService(KeyguardManager::class.java)
    }

    private fun requestConfirmation() {
        if (!keyguardManager.isDeviceSecure) {
            Toast.makeText(this, "No lock screen set", Toast.LENGTH_SHORT).show()
            return
        }

        val intent = keyguardManager.createConfirmDeviceCredentialIntent(
            "Authentication required",
            "Confirm your PIN to access secure notes"
        )
        startActivityForResult(intent, REQUEST_CODE_CONFIRM_DEVICE_CREDENTIALS)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_CODE_CONFIRM_DEVICE_CREDENTIALS) {
            if (resultCode == Activity.RESULT_OK) {
                openSecureContent()
            } else {
                Toast.makeText(this, "Authentication failed", Toast.LENGTH_SHORT).show()
            }
        }
    }

    companion object { private const val REQUEST_CODE_CONFIRM_DEVICE_CREDENTIALS = 1001 }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`import android.app.KeyguardManager;
import android.app.Activity;
import android.content.Intent;
import android.widget.Toast;

public class SecureActivity extends Activity {
    private KeyguardManager keyguardManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        keyguardManager = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
    }

    private void requestConfirmation() {
        if (!keyguardManager.isDeviceSecure()) {
            Toast.makeText(this, "No lock screen set", Toast.LENGTH_SHORT).show();
            return;
        }

        Intent intent = keyguardManager.createConfirmDeviceCredentialIntent(
            "Authentication required",
            "Confirm your PIN to access secure notes"
        );
        startActivityForResult(intent, 1001);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == 1001 && resultCode == RESULT_OK) {
            openSecureContent();
        }
    }
}`}
      />

      <h2>Dismissing the Keyguard</h2>

      <p>
        <code>requestDismissKeyguard()</code> requests that the system dismiss the keyguard
        and reveal the underlying activity. This works only when the device is already
        unlocked with a secure credential and the calling activity was launched from that
        trusted state — for example, when a notification launches the app.
      </p>

      <CodeBlock
        title="Dismissing the Keyguard"
        language="kotlin"
        code={`class NotificationLaunchActivity : AppCompatActivity() {
    private lateinit var keyguardManager: KeyguardManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        keyguardManager = getSystemService(KeyguardManager::class.java)
    }

    override fun onStart() {
        super.onStart()
        if (keyguardManager.isKeyguardLocked) {
            keyguardManager.requestDismissKeyguard(
                this,
                object : KeyguardManager.KeyguardDismissCallback() {
                    override fun onDismissError() {
                        super.onDismissError()
                    }
                    override fun onDismissSucceeded() {
                        super.onDismissSucceeded()
                        showSensitiveContent()
                    }
                }
            )
        } else {
            showSensitiveContent()
        }
    }
}`}
      />

      <Callout type="note" title="Use with Trusted State">
        requestDismissKeyguard() is intended for activities launched from a user gesture
        or trusted system UI. Do not use it to bypass the lock screen silently; the
        system only allows dismissal when the device is already unlocked and secure.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Always check <code>isDeviceSecure()</code> before prompting for credentials</li>
        <li>Use <code>createConfirmDeviceCredentialIntent()</code> for per-access authentication</li>
        <li>Observe <code>ACTION_USER_PRESENT</code> broadcasts when monitoring lock state changes</li>
        <li>Never attempt to programmatically bypass the keyguard without user interaction</li>
        <li>Combine biometric authentication with device credentials for a smoother UX</li>
      </ul>

      <QuizCard
        question="Which KeyguardManager method launches the system credential confirmation UI?"
        options={['isDeviceSecure()', 'requestDismissKeyguard()', 'createConfirmDeviceCredentialIntent()', 'isKeyguardLocked()']}
        correctIndex={2}
        explanation="createConfirmDeviceCredentialIntent() builds an Intent that launches the system lock screen UI and returns RESULT_OK or RESULT_CANCELED."
      />

      <ExerciseCard
        title="Gated Note Reader"
        description="Implement an Activity that shows sensitive notes only after the user confirms their device PIN. If no secure lock is configured, prompt the user to set one."
        difficulty="Beginner"
        solution={`class NoteActivity : AppCompatActivity() {
    private lateinit var km: KeyguardManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        km = getSystemService(KeyguardManager::class.java)
    }

    fun onViewSecretNote() {
        if (!km.isDeviceSecure) {
            startActivity(Intent(Settings.ACTION_SECURITY_SETTINGS))
            return
        }
        val intent = km.createConfirmDeviceCredentialIntent(
            "Unlock Note", "Verify identity")
        startActivityForResult(intent, 100)
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        KeyguardManager ties your app into the system lock screen. Use
        <code>isDeviceSecure()</code> and <code>isKeyguardLocked()</code> to check the
        lock state, <code>createConfirmDeviceCredentialIntent()</code> to prompt the user,
        and <code>requestDismissKeyguard()</code> only from trusted launch contexts to
        temporarily reveal the underlying activity.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/download-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Download Manager
        </Link>
        <Link to="/part4/location-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Location Manager →
        </Link>
      </div>
    </div>
  )
}
