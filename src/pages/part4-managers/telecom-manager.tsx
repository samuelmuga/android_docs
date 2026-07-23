import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function TelecomManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>TelecomManager</h1>

      <h2>Definition</h2>
      <p>
        TelecomManager is the system service responsible for placing and managing phone calls,
        retrieving line information, and interacting with the default dialer. It is obtained via
        <code>context.getSystemService(Context.TELECOM_SERVICE)</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        TelecomManager provides the core calling APIs: <code>placeCall()</code>, <code>endCall()</code>,
        and <code>acceptRingingCall()</code>. It also exposes whether the current app is the default
        dialer and manages <code>ConnectionService</code> implementations that integrate with
        the system calling UI.
      </p>

      <Diagram
        title="TelecomManager Architecture"
        chart={`lowchart TD
    TM[TelecomManager] --> PC[placeCall]
    TM --> EC[endCall]
    TM --> DD[isDefaultDialer]
    
    TM --> CS[ConnectionService]
    CS --> PAM[PhoneAccountManager]
    PAM --> PA[PhoneAccount]
    
    PC --> IN[Intent with CALL_PHONE]
    EC --> CAL[Current Call]
    DD --> VER[Manifest Role Check]
    
    PA --> CAP[Capabilities]
    PA --> ADD[Address / URI]
    
    style TM fill:#8b5cf6
    style CS fill:#f59e0b
    style PA fill:#06b6d4`}
      />

      <h2>Place Call</h2>
      <p>
        <code>placeCall()</code> sends a <code>Uri</code> to the telecom stack. Only the default
        dialer or a system app can place calls directly. Non-dialer apps should instead use an
        implicit <code>ACTION_DIAL</code> intent so the user can confirm the number in the dialer UI.
      </p>

      <CodeBlock
        title="Placing a Call as Default Dialer"
        language="kotlin"
        code={`al tm = getSystemService(Context.TELECOM_SERVICE) as TelecomManager
val handle = Uri.fromParts("tel", "+15551234567", null)

val extras = Bundle().apply {
    putBoolean(TelecomManager.EXTRA_START_CALL_WITH_SPEAKERPHONE, true)
}

tm.placeCall(handle, extras)`}
      />

      <h2>End Call</h2>
      <p>
        <code>endCall()</code> terminates the current active call and returns true if the call
        was successfully ended. Like placeCall, this requires the default dialer role or
        privileged system permission.
      </p>

      <CodeBlock
        title="Ending the Active Call"
        language="kotlin"
        code={`al tm = getSystemService(Context.TELECOM_SERVICE) as TelecomManager
if (tm.isInCall) {
    val ended = tm.endCall()
    Log.d("Telecom", "Call ended=\$ended")
} else {
    Log.d("Telecom", "No active call")
}`}
      />

      <h2>Default Dialer Role</h2>
      <p>
        Android verifies the default dialer through the role system. Declare
        <code>ROLE_DIALER</code> in your manifest and implement
        <code>InCallService</code>. The system prompts the user to select your app as default.
        Only the default dialer can call <code>placeCall()</code> and <code>endCall()</code>.
      </p>

      <CodeBlock
        title="Manifest Default Dialer Declaration"
        language="kotlin"
        code={`manifest>
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.READ_CALL_LOG" />
    
    <service
        android:name=".MyInCallService"
        android:permission="android.permission.BIND_INCALL_SERVICE">
        <intent-filter>
            <action android:name="android.telecom.InCallService" />
        </intent-filter>
    </service>
    
    <intent-filter>
        <action android:name="android.intent.action.DIAL" />
        <category android:name="android.intent.category.DEFAULT" />
        <data android:scheme="tel" />
    </intent-filter>
</manifest>`}
      />

      <h2>ConnectionService and PhoneAccountManager</h2>
      <p>
        A <code>ConnectionService</code> bridges third-party calling apps to the native phone UI.
        Register the service and a <code>PhoneAccount</code> via <code>PhoneAccountManager</code>.
        The system routes calls through your service, presenting them in the stock Phone app's
        recent-calls list and in-call UI.
      </p>

      <CodeBlock
        title="Registering a PhoneAccount"
        language="kotlin"
        code={`al account = PhoneAccount.builder(UUID.randomUUID(), "MyVoIP")
    .setCapabilities(PhoneAccount.CAPABILITY_CALL_PROVIDER)
    .setAddress(Uri.fromParts("tel", "+15550000000", null))
    .setIcon(Icon.createWithResource(context, R.drawable.ic_call))
    .build()

val pm = getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as PhoneAccountManager
pm.registerPhoneAccount(account)`}
      />

      <Callout type="warning" title="Runtime Permissions">
        <code>placeCall()</code> and <code>endCall()</code> require <code>CALL_PHONE</code>. On
        Android 6.0 and above, request this permission at runtime. Apps that are not the default
        dialer cannot place calls silently and must fall back to ACTION_DIAL.
      </Callout>

      <QuizCard
        question="Which permission is required for TelecomManager.placeCall()?"
        options={['READ_PHONE_STATE', 'CALL_PHONE', 'MANAGE_OWN_CALLS', 'CALL_PRIVILEGED']}
        correctIndex={1}
        explanation="CALL_PHONE allows apps to initiate phone calls. CALL_PRIVILEGED is a system-only permission. Default dialer status is required to call TelecomManager.placeCall directly."
      />

      <ExerciseCard
        title="Default Dialer Checker"
        description="Write an Activity that checks whether the app is the default dialer. If not, launch the role chooser via RoleManager. Display the result in a TextView."
        difficulty="Beginner"
        solution={`lass DialerRoleActivity : AppCompatActivity() {
    private lateinit var statusText: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        statusText = TextView(this)

        val tm = getSystemService(Context.TELECOM_SERVICE) as TelecomManager
        val isDefault = tm.defaultDialerPackage == packageName

        statusText.text = if (isDefault) {
            "Default dialer"
        } else {
            val intent = Intent(RoleManager.ACTION_MANAGE_ROLE)
                .putExtra(RoleManager.EXTRA_ROLE_NAME, RoleManager.ROLE_DIALER)
            startActivityForResult(intent, 1001)
            "Not default dialer — launching chooser"
        }

        setContentView(statusText)
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        TelecomManager is the gateway to native call control. Implement the default dialer role,
        register a PhoneAccount for system integration, and always respect runtime permissions.
        ConnectionService lets third-party apps integrate deeply with the system telephony stack.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/subscription-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Subscription Manager
        </Link>
        <Link to="/part4/telephony-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Telephony Manager →
        </Link>
      </div>
    </div>
  )
}
