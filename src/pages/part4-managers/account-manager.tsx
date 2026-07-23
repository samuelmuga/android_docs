import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AccountManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>AccountManager</h1>

      <h2>Definition</h2>
      <p>
        AccountManager is a system service that provides access to a centralized registry
        of user accounts on the device. It allows applications to retrieve and manage
        accounts, obtain authentication tokens, and communicate with authenticator services.
      </p>

      <h2>Purpose</h2>
      <p>
        AccountManager abstracts the complexity of account authentication. It lets apps
        request auth tokens without knowing account credentials, supports pluggable
        authenticators, and integrates with the system account picker UI. This reduces
        the need for apps to manage passwords directly.
      </p>

      <h2>Core Components</h2>

      <h3>Account</h3>
      <p>
        The <code>Account</code> class represents a user account with a name and type
        (e.g., <code>"com.google"</code>). Accounts are registered by authenticator
        applications and stored in the system account database.
      </p>

      <h3>AccountAuthenticator</h3>
      <p>
        An <code>AbstractAccountAuthenticator</code> subclass that performs the actual
        authentication. It handles token requests, credential confirmations, and account
        creation. The authenticator runs in its own process and communicates with the
        AccountManager via binder IPC.
      </p>

      <h3>Auth Tokens</h3>
      <p>
        Auth tokens are short-lived credentials issued by the authenticator. The
        AccountManager caches tokens and silently refreshes them when possible, so apps
        rarely need to request user intervention for token renewal.
      </p>

      <Diagram
        title="AccountManager Authentication Flow"
        chart={`sequenceDiagram
    participant App
    participant AM as AccountManager
    participant Auth as AccountAuthenticator
    
    App->>AM: getAuthToken(account, authTokenType)
    AM->>AM: Check cached token
    
    alt Token valid
        AM->>App: Return token
    else Token invalid
        AM->>Auth: getAuthToken(...)
        Auth->>Auth: Prompt user if needed
        Auth->>AM: Return new token
        AM->>AM: Cache token
        AM->>App: Return token
    end`}
      />

      <h2>Kotlin Example: Adding an Account</h2>

      <CodeBlock
        title="Adding an Account"
        language="kotlin"
        code={`import android.accounts.Account
import android.accounts.AccountManager
import android.content.Context
import android.content.Intent

class AccountHelper(private val context: Context) {
    private val accountManager = AccountManager.get(context)

    fun addAccount(accountName: String, accountType: String, password: String?) {
        val account = Account(accountName, accountType)
        val future = accountManager.addAccountExplicitly(account, password, null)
        
        if (future) {
            // Notify the authenticator
            accountManager.notifyAccountAuthenticated(account)
        }
    }

    fun getAccounts(accountType: String): List<Account> {
        return accountManager.getAccountsByType(accountType).toList()
    }
}`}
      />

      <h2>Kotlin Example: Requesting Auth Token</h2>

      <CodeBlock
        title="Requesting an Auth Token"
        language="kotlin"
        code={`import android.accounts.Account
import android.accounts.AccountManager
import android.accounts.AccountManagerFuture
import android.app.Activity
import android.os.Bundle

class AuthTokenHelper(private val activity: Activity) {
    private val accountManager = AccountManager.get(activity)

    fun getAuthToken(account: Account, authTokenType: String): AccountManagerFuture<Bundle> {
        return accountManager.getAuthToken(
            account,
            authTokenType,
            null,
            activity,
            { future ->
                try {
                    val result = future.result
                    val token = result.getString(AccountManager.KEY_AUTHTOKEN)
                    // Use token for API requests
                } catch (e: Exception) {
                    // Handle failure
                }
            },
            null
        )
    }
}`}
      />

      <h2>Kotlin Example: Custom AccountAuthenticator</h2>

      <CodeBlock
        title="AccountAuthenticator Implementation"
        language="kotlin"
        code={`import android.accounts.AbstractAccountAuthenticator
import android.accounts.Account
import android.accounts.AccountAuthenticatorResponse
import android.accounts.NetworkErrorException
import android.content.Context
import android.os.Bundle

class SampleAuthenticator(private val context: Context) : AbstractAccountAuthenticator(context) {

    override fun editProperties(response: AccountAuthenticatorResponse?, accountType: String?): Bundle {
        return Bundle()
    }

    override fun addAccount(
        response: AccountAuthenticatorResponse?,
        accountType: String?,
        authTokenType: String?,
        requiredFeatures: Array<out String>?,
        options: Bundle?
    ): Bundle {
        val intent = Intent(context, LoginActivity::class.java)
        intent.putExtra(AccountManager.KEY_ACCOUNT_AUTHENTICATOR_RESPONSE, response)
        val bundle = Bundle()
        bundle.putParcelable(AccountManager.KEY_INTENT, intent)
        return bundle
    }

    override fun confirmCredentials(
        response: AccountAuthenticatorResponse?,
        account: Account?,
        options: Bundle?
    ): Bundle? {
        return null
    }

    override fun getAuthToken(
        response: AccountAuthenticatorResponse?,
        account: Account?,
        authTokenType: String?
    ): Bundle {
        val result = Bundle()
        result.putString(AccountManager.KEY_ACCOUNT_NAME, account?.name)
        result.putString(AccountManager.KEY_ACCOUNT_TYPE, account?.type)
        return result
    }

    override fun hasFeatures(response: AccountAuthenticatorResponse?, account: Account?, features: Array<out String>?): Bundle {
        val result = Bundle()
        result.putBoolean(AccountManager.KEY_BOOLEAN_RESULT, false)
        return result
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`import android.accounts.Account;
import android.accounts.AccountManager;
import android.content.Context;

public class AccountHelper {
    private final AccountManager accountManager;

    public AccountHelper(Context context) {
        this.accountManager = AccountManager.get(context);
    }

    public boolean addAccount(String accountName, String accountType, String password) {
        Account account = new Account(accountName, accountType);
        return accountManager.addAccountExplicitly(account, password, null);
    }

    public Account[] getAccounts(String accountType) {
        return accountManager.getAccountsByType(accountType);
    }

    public String getAuthToken(Account account, String authTokenType) {
        AccountManagerFuture<Bundle> future =
            accountManager.getAuthToken(account, authTokenType, null, false, null, null);
        try {
            Bundle result = future.getResult();
            return result.getString(AccountManager.KEY_AUTHTOKEN);
        } catch (Exception e) {
            return null;
        }
    }
}`}
      />

      <Callout type="warning" title="Permission Requirement">
        Calling <code>getAuthToken()</code> requires the <code>GET_ACCOUNTS</code> permission.
        On Android 6.0 (API 23) and above, this is a dangerous permission and must be
        requested at runtime. On Android 10 (API 29) and above, the
        <code>GET_ACCOUNTS</code> permission does not grant access to email addresses.
      </Callout>

      <QuizCard
        question="Which method does AccountManager use to return cached authentication tokens?"
        options={['getPassword()', 'peekAuthToken()', 'getAuthToken()', 'getPreviousAuthToken()']}
        correctIndex={1}
        explanation="peekAuthToken() returns the cached token for an account without invalidating it. getAuthToken() may start a network request and invalidate the cached token. getPreviousAuthToken() was used during failed authentication flows and is deprecated."
      />

      <ExerciseCard
        title="Social Login Token Retriever"
        description="Implement an AccountHelper that retrieves a social login auth token from AccountManager. If the token is expired or missing, the app should trigger the AccountAuthenticator to re-authenticate the user silently or via UI."
        difficulty="Advanced"
        solution={`class SocialLoginHelper(private val context: Context) {
    private val accountManager = AccountManager.get(context)
    private val authTokenType = "com.example.app.SOCIAL_AUTH"

    fun getSocialToken(account: Account, callback: (String?) -> Unit) {
        val token = accountManager.peekAuthToken(account, authTokenType)
        
        if (!token.isNullOrEmpty()) {
            callback(token)
            return
        }

        accountManager.getAuthToken(
            account,
            authTokenType,
            null,
            false,
            { future ->
                try {
                    val result = future.result
                    val newToken = result.getString(AccountManager.KEY_AUTHTOKEN)
                    callback(newToken)
                } catch (e: Exception) {
                    callback(null)
                }
            },
            null
        )
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        AccountManager centralizes account and authentication operations. By delegating
        token management to authenticators, apps avoid handling credentials directly.
        Use <code>peekAuthToken()</code> for fast cached lookups and
        <code>getAuthToken()</code> for guaranteed valid tokens.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/biometric-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: BiometricManager
        </Link>
        <Link to="/part4/print-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: PrintManager →
        </Link>
      </div>
    </div>
  )
}
