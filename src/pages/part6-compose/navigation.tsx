import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function NavigationPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose Navigation</h1>

      <p>
        Jetpack Navigation Compose provides a declarative way to handle in-app navigation
        in Jetpack Compose. It replaces the XML-based navigation graph and Fragment-based
        navigation model with Kotlin functions and composable destinations. Navigation
        Compose integrates with the <code>NavController</code> to manage the back stack
        and handle user events.
      </p>

      <h2>Definition</h2>

      <p>
        Navigation is a framework for moving between screens. In Compose, navigation is
        defined using a <code>NavHost</code> composable that maps destinations to routes.
        The <code>NavController</code> manages the back stack, processes navigation
        commands, and exposes the current back stack entry.
      </p>

      <h2>NavController and NavHost</h2>

      <p>
        <code>NavController</code> is the central API for navigation. It is created using
        <code>rememberNavController()</code> and passed to <code>NavHost</code>,
        which contains the navigation graph defined as composable destinations.
      </p>

      <CodeBlock
        title="Basic Navigation Setup"
        language="kotlin"
        code={`import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController

@Composable
fun AppNavigation() {
    val navController = rememberNavController()

    NavHost(navController = navController, startDestination = Screen.Home.route) {
        composable(Screen.Home.route) {
            HomeScreen(
                onNavigateToDetails = { navController.navigate(Screen.Details.route) }
            )
        }
        composable(Screen.Details.route) {
            DetailsScreen(
                onBack = { navController.popBackStack() }
            )
        }
    }
}`}
      />

      <h2>Navigation Arguments</h2>

      <p>
        Compose Navigation supports passing arguments between destinations. Arguments are
        defined in the route string using placeholders and retrieved via the
        <code>backStackEntry.arguments</code> bundle. For type-safe arguments, use
        generated <code>NavType</code> and <code>SavedStateHandle</code>.
      </p>

      <CodeBlock
        title="Navigation Arguments"
        language="kotlin"
        code={`sealed class Screen(val route: String) {
    data object Home : Screen("home")
    data object Details : Screen("details/{itemId}")
    data object Profile : Screen("profile?userId={userId}")
}

// Extracting arguments
@Composable
fun DetailsScreen(navController: NavController) {
    val backStackEntry = navController.currentBackStackEntryAsState().value
    val itemId = backStackEntry?.arguments?.getString("itemId") ?: ""

    val userId by navController.currentBackStackEntryAsState().value
        ?.savedStateHandle
        ?.getLiveData&lt;String&gt;("userId")
        ?.observeAsState()
}`}
      />

      <h2>Nested Graphs</h2>

      <p>
        Complex apps use nested navigation graphs to organize destinations by feature or
        user flow. Nested graphs have their own start destination and can be nested
        within other graphs, enabling modular architecture.
      </p>

      <CodeBlock
        title="Nested Graphs"
        language="kotlin"
        code={`NavHost(navController = navController, startDestination = "main") {
    navigation(startDestination = Screen.Home.route, route = "main") {
        composable(Screen.Home.route) { HomeScreen(navController) }
        composable(Screen.Details.route) { DetailsScreen(navController) }
        composable(Screen.Settings.route) { SettingsScreen(navController) }
    }

    navigation(startDestination = Screen.Login.route, route = "auth") {
        composable(Screen.Login.route) { LoginScreen(navController) }
        composable(Screen.Register.route) { RegisterScreen(navController) }
    }
}`}
      />

      <h2>Navigation UI</h2>

      <p>
        Material3 provides navigation UI components that work seamlessly with
        <code>NavController</code>. <code>NavigationBar</code> (bottom navigation bar),
        <code>NavigationRail</code>, and <code>NavigationDrawer</code> are Material3
        components that automatically reflect the current destination.
      </p>

      <CodeBlock
        title="Bottom Navigation Bar"
        language="kotlin"
        code={`@Composable
fun MainScreen(navController: NavController) {
    val items = listOf(
        NavigationItem("Home", Icons.Default.Home, "home"),
        NavigationItem("Search", Icons.Default.Search, "search"),
        NavigationItem("Profile", Icons.Default.Person, "profile")
    )

    Scaffold(
        bottomBar = {
            NavigationBar {
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentDestination = navBackStackEntry?.destination

                items.forEach { item ->
                    NavigationBarItem(
                        icon = { Icon(item.icon, contentDescription = item.label) },
                        label = { Text(item.label) },
                        selected = currentDestination?.route == item.route,
                        onClick = {
                            navController.navigate(item.route) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        }
    ) { innerPadding -&gt;
        NavHost(
            navController = navController,
            startDestination = "home",
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("home") { HomeScreen() }
            composable("search") { SearchScreen() }
            composable("profile") { ProfileScreen() }
        }
    }
}`}
      />

      <Diagram
        title="Compose Navigation Graph"
        chart={`flowchart TD
    A[NavHost] --> B[Mock Graph]
    B --> C[Home]
    B --> D[Details]
    B --> E[Profile]
    
    A --> F[Nested Graph: Auth]
    F --> G[Login]
    F --> H[Register]
    
    I[NavController] --> J[Back Stack]
    J --> K[Home]
    K --> L[Details]
    L --> M[Profile]
    
    M -.->|popBackStack| L`}
      />

      <h2>Type-Safe Navigation</h2>

      <p>
        Navigation Compose 2.7+ supports type-safe routes using the
        <code>NavType</code> system. Pass arguments directly as function parameters
        instead of manually extracting bundles. This eliminates runtime errors from missing
        or misnamed arguments.
      </p>

      <CodeBlock
        title="Type-Safe Arguments"
        language="kotlin"
        code={`// Define typed routes
@Serializable
sealed interface Route {
    @Serializable data object Home : Route
    @Serializable data class Details(val itemId: String) : Route
    @Serializable data class Profile(val userId: String? = null) : Route
}

// Type-safe navigation functions
fun NavController.navigateToDetails(itemId: String) {
    navigate(route = Route.Details(itemId))
}

// In NavHost
composable&lt;Route.Details&gt; { backStackEntry -&gt;
    val args = backStackEntry.toRoute&lt;Route.Details&gt;()
    DetailsScreen(itemId = args.itemId)
}`}
      />

      <h2>Bottom Navigation with Nested Graphs</h2>

      <CodeBlock
        title="Nested Bottom Navigation"
        language="kotlin"
        code={`@Serializable
sealed interface BottomTab {
    @Serializable data object Home : BottomTab
    @Serializable data object Feed : BottomTab
    @Serializable data object Profile : BottomTab
}

@Composable
fun MainScreen() {
    val navController = rememberNavController()

    Scaffold(
        bottomBar = {
            val currentDestination = navController.currentBackStackEntryAsState().value?.destination
            NavigationBar {
                BottomTab.entries.forEach { tab -&gt;
                    NavigationBarItem(
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label) },
                        selected = currentDestination?.hierarchy?.any { it.route == tab::class.qualifiedName } == true,
                        onClick = {
                            navController.navigate(tab) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        }
    ) { paddingValues -&gt;
        NavHost(
            navController = navController,
            startDestination = BottomTab.Home,
            modifier = Modifier.padding(paddingValues)
        ) {
            composable&lt;BottomTab.Home&gt; { HomeScreen() }
            composable&lt;BottomTab.Feed&gt; { FeedScreen() }
            composable&lt;BottomTab.Profile&gt; { ProfileScreen() }
        }
    }
}`}
      />

      <h2>Passing Complex Data</h2>

      <p>
        For complex objects, pass a lightweight identifier (such as an ID) through
        navigation arguments rather than serializing the entire object. Load the full
        object in the destination ViewModel using the ID.
      </p>

      <CodeBlock
        title="Complex Data Navigation"
        language="kotlin"
        code={`// Pass ID only
navController.navigate(Screen.Details(itemId = user.id))

// In destination ViewModel, load by ID
class DetailsViewModel @Inject constructor(
    private val repository: UserRepository,
    savedStateHandle: SavedStateHandle
) : ViewModel() {
    val userId: String = savedStateHandle["itemId"] ?: ""
    val user: StateFlow&lt;User?&gt; = repository.getUser(userId)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)
}`}
      />

      <Callout type="warning" title="Navigation Back Stack">
        Using <code>popUpTo</code> with <code>saveState = true</code> preserves the state
        of popped destinations. Always combine it with <code>restoreState = true</code> on
        the clicked item to restore the previously saved state when the user navigates
        back.
      </Callout>

      <QuizCard
        question="What is the purpose of launchSingleTop in navigate()?"
        options={[
          'Prevents multiple copies of the same destination on the back stack',
          'Clears the entire back stack',
          'Saves the state of the current destination',
          'Restarts the navigation graph'
        ]}
        correctIndex={0}
        explanation="launchSingleTop prevents launching a new instance of the destination if it is already on top of the back stack. This is useful for bottom navigation tabs where re-selecting the same tab should not create a duplicate entry."
      />

      <QuizCard
        question="How should complex objects be passed between composable destinations?"
        options={[
          'Serialize them as JSON strings in route arguments',
          'Pass an ID via arguments and fetch the object in the destination',
          'Use global variables',
          'Use putExtra on the Intent'
        ]}
        correctIndex={1}
        explanation="Pass an lightweight identifier (such as a database ID or UUID) as a navigation argument. Fetch the full object in the destination ViewModel or screen using that ID. This keeps the back stack lightweight and avoids serialization issues."
      />

      <ExerciseCard
        title="Parameterized Deep Link"
        description="Implement a composable destination that accepts a session token as a query parameter. Verify the token in the ViewModel and navigate to the login screen if the token is invalid. Show how to declare intent filters for deep linking in the manifest."
        difficulty="Advanced"
        solution={`composable(
    route = "session/{token}",
    deepLinks = listOf(navDeepLink&lt;Unit&gt;(
        uriPattern = "myapp://session/{token}"
    ))
) { backStackEntry -&gt;
    val token = backStackEntry.toRoute&lt;SessionRoute&gt;().token
    val viewModel: SessionViewModel = hiltViewModel()

    LaunchedEffect(token) {
        if (!viewModel.isValidToken(token)) {
            navController.navigate(Screen.Login) {
                popUpTo(Screen.Session(token)) { inclusive = true }
            }
        }
    }
}

// AndroidManifest.xml
&lt;activity ...&gt;
    &lt;intent-filter&gt;
        &lt;action android:name="android.intent.action.VIEW" /&gt;
        &lt;data android:scheme="myapp" android:host="session" /&gt;
    &lt;/intent-filter&gt;
&lt;/activity&gt;`}
      />

      <h2>Summary</h2>

      <p>
        Compose Navigation provides a declarative, type-safe way to build in-app
        navigation. Use <code>NavController</code> for navigation commands, define
        destinations in <code>NavHost</code>, pass lightweight arguments for data,
        organize screens with nested graphs, and integrate Material3 navigation UI
        components for standard navigation patterns.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part6/material3" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Material 3
        </Link>
        <Link to="/part6/performance" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Performance →
        </Link>
      </div>
    </div>
  )
}
