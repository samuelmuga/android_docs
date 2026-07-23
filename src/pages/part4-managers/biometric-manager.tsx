import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function BiometricManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Biometric Manager</h1>

      <h2>Definition</h2>
      <p>
        BiometricManager is a system service that determines the availability of biometric
        authentication on the current device. BiometricPrompt is the high-level UI API that
        presents a standardized, vendor-agnostic authentication prompt. Together they provide
        the recommended authentication surface for modern Android apps.
      </p>

      <h2>Purpose</h2>
      <p>
        Biometric authentication replaces custom fingerprint or face authentication implementations
        with a single, familiar user experience across the ecosystem. The framework handles
        enrollment detection, spoof detection, fallback to credential authentication, and secure
        crypto key binding. This reduces interop risk and ensures compliance with Google Play
        security requirements.
      </p>

      <Diagram
        title="Biometric Authentication Flow"
        chart={`lowchart TD
    APP[Application] --> BP[BiometricPrompt]
    BP --> BM[BiometricManager.canAuthenticate]
    BM --> FID[BiometricService]
    FID --> HW[Hardware: Fingerprint / Face / Iris]
    HW --> RESULT[AuthenticationResult]
    RESULT --> APP

    BM -->|No biometrics| FALLBACK[Device Credential]
    BP -->|User cancels| ERR[UserCanceledError]
    APP --> ERR

    style BP fill:#8b5cf6
    style FID fill:#06b6d4
    style RESULT fill:#10b981`}
      />

      <h2>BiometricManager and Strength Levels</h2>
      <p>
        BiometricManager.canAuthenticate() returns a numeric status code and signals whether the
        device has enrolled biometrics and whether they meet a requested strength. The strength
        levels are CLASS_3 (strong, e.g., fingerprint under 0.1 % spoof acceptance rate),
        CLASS_2 (weak, e.g., face with a low bar), and CLASS_1 (convenience, e.g., under-device
        touch). useCryptography() keys should be bound only to CLASS_3 biometrics.
      </p>

      <h2>BiometricPrompt</h2>
      <p>
        BiometricPrompt.authenticate() launches a prompt managed by the system. In AndroidX,
        the prompt is built via BiometricPrompt.Builder and requires an executor and callback.
        The callback implements BiometricAuthenticationCallback for onAuthenticationSucceeded() and
        onAuthenticationError(). CryptoContext allows app to bind a Cipher or Signature, enabling
        key usage only after successful biometric authentication.
      </p>

      <CodeBlock
        title="BiometricPrompt with Crypto"
        language="kotlin"
        code={`lass BiometricAuth(private val activity: FragmentActivity) {
    private val executor = ContextCompat.getMainExecutor(activity)

    fun authenticate(callback: (Boolean) -> Unit) {
        val biometricManager = BiometricManager.from(activity)
        if (biometricManager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG)
            != BiometricManager.BIOMETRIC_SUCCESS) {
            callback(false)
            return
        }

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle("Secure Login")
            .setSubtitle("Use your fingerprint")
            .setNegativeButtonText("Cancel")
            .build()

        val biometricPrompt = BiometricPrompt(activity, executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    super.onAuthenticationSucceeded(result)
                    callback(true)
                }

                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    super.onAuthenticationError(errorCode, errString)
                    Log.e("Biometric", "Error \$errorCode: \$errString")
                    callback(false)
                }
            })

        biometricPrompt.authenticate(promptInfo)
    }
}`}
      />

      <h2>AuthResult and Cryptography</h2>
      <p>
        BiometricPrompt.AuthenticationResult carries Cipher, Mac, or Signature objects populated
        after a successful authentication. These objects are initialized with keys generated inside
        Android Keystore and marked requireUserAuthentication(). Because the key material never
        leaves the TEE, biometric binding protects the key even if the process is compromised.
      </p>

      <h2>KotlinX Biometric Library</h2>
      <p>
        The androidx.biometric library standardizes prompt construction and backward compatibility.
        BiometricManager.Authenticators combines flags with the bitwise OR operator, e.g.,
        BIOMETRIC_STRONG or DEVICE_CREDENTIAL. canAuthenticate() returns BIOMETRIC_SUCCESS,
        BIOMETRIC_ERROR_NO_HARDWARE, BIOMETRIC_ERROR_HW_UNAVAILABLE, or
        BIOMETRIC_ERROR_NONE_ENROLLED. The library returns AuthResult from the prompt, allowing
        the app to branch on success or cancellation without mapping raw error codes manually.
      </p>

      <h2>Prompt Lifecycle and Lockout</h2>
      <p>
        The biometric prompt lifetime is tied to the host Activity or Fragment. When the host
        is destroyed, the prompt is dismissed. To persist across configuration changes, retain
        the BiometricPrompt instance in a ViewModel or FragmentManager. Lockout occurs after
        too many failed attempts; in that state, canAuthenticate() returns
        BIOMETRIC_ERROR_LOCKOUT and the prompt shows a fallback button if DEVICE_CREDENTIAL
        was permitted.
      </p>

      <Callout type="important" title="Fallback Behavior">
        SetAllowedAuthenticators() determines whether fallback to device credentials is permitted.
        BIOMETRIC_STRONG or DEVICE_CREDENTIAL can be combined, but using DEVICE_CREDENTIAL alone
        downgrades the authentication to PIN or pattern. Avoid BIOMETRIC_WEAK for app-wide
        authorization; it is intended for non-sensitive convenience flows only.
      </Callout>

      <CodeBlock
        title="BiometricPrompt Builder"
        language="kotlin"
        code={`al executor = ContextCompat.getMainExecutor(this)
val biometricPrompt = BiometricPrompt(this, executor, callback)

val promptInfo = BiometricPrompt.PromptInfo.Builder()
    .setTitle("Authenticate")
    .setSubtitle("Confirm your identity")
    .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL)
    .build()

biometricPrompt.authenticate(promptInfo)`}
      />

      <QuizCard
        question="Which authenticator flag should be used for app-wide authorization that requires strong biometrics?"
        options={[
          'BIOMETRIC_WEAK',
          'DEVICE_CREDENTIAL',
          'BIOMETRIC_STRONG',
          'BIOMETRIC_CONVENIENCE'
        ]}
        correctIndex={2}
        explanation="BIOMETRIC_STRONG maps to Class 3 biometrics, which have the highest spoof resistance and are accepted for app-wide authorization. BIOMETRIC_WEAK is for convenience flows, and DEVICE_CREDENTIAL falls back to PIN or pattern."
      />

      <ExerciseCard
        title="Crypto-Bound Login"
        description="Generate a symmetric AES key in Android Keystore that requires user authentication for every use. Encrypt a string and decrypt it only after successful BiometricPrompt authentication. Return the plaintext to the UI."
        difficulty="Advanced"
        solution={`al keyGen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
val spec = KeyGenParameterSpec.Builder("session_key", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
    .setBlockModes(KeyProperties.BLOCK_MODE_CBC)
    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_PKCS7)
    .setUserAuthenticationRequired(true)
    .build()
keyGen.init(spec)
val secretKey = keyGen.generateKey()`}
      />

      <h2>Summary</h2>
      <p>
        BiometricManager and BiometricPrompt provide a unified, secure way to gate application
        functionality behind the user's identity. Prefer BIOMETRIC_STRONG for sensitive operations,
        bind cryptographic keys through Android Keystore, and always handle cancellation and lockout
        gracefully.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/battery-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Battery Manager
        </Link>
        <Link to="/part4/bluetooth-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Bluetooth Manager →
        </Link>
      </div>
    </div>
  )
}
