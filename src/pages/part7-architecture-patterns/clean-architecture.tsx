import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CleanArchitecturePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Clean Architecture</h1>

      <h2>Definition</h2>
      <p>
        Clean Architecture, articulated by Robert C. Martin, separates an application into
        concentric layers. Each layer depends only on inner layers. The innermost layers contain
        enterprise business rules. The outermost layers contain frameworks and delivery mechanisms.
        This separation insulates critical logic from external change.
      </p>

      <h2>Purpose</h2>
      <p>
        The architecture exists to decouple the application from its delivery mechanism, database,
        and UI. When the database, framework, or presentation layer changes, the inner layers
        remain untouched. Clean Architecture makes the system testable at the domain level and
        ensures that business rules do not depend on Android-specific APIs.
      </p>

      <Diagram
        title="Clean Architecture Layers"
        chart={`flowchart TD
    subgraph Frameworks
        UI[UI Framework<br/>Compose / XML]
        DB[Database<br/>Room / SQLite]
        WEB[Web / Network]
    end

    subgraph Interface_Adapters
        REPO[Repositories]
        VIEWMODEL[ViewModels / Presenters]
        GATEWAY[Gateways / Mappers]
    end

    subgraph Use_Cases
        UC1[GetUserProfile]
        UC2[SignInUser]
        UC3[SyncLocalData]
    end

    subgraph Entities
        ENT[Entity<br/>User, Account, Transaction]
    end

    UI --> DB
    UI --> VIEWMODEL
    VIEWMODEL --> REPO
    REPO --> GATEWAY
    GATEWAY --> UC1
    UC1 --> ENT

    style Frameworks fill:#ef4444
    style Interface_Adapters fill:#f59e0b
    style Use_Cases fill:#06b6d4
    style Entities fill:#8b5cf6`}
      />

      <h2>The Dependency Rule</h2>
      <p>
        Source code dependencies must point inward only. Entities know nothing about use cases.
        Use cases know nothing about interface adapters. Interface adapters know nothing about
        frameworks. The dependency rule is enforced by designing interfaces so that the outer layer
        implements interfaces defined in inner layers, not the reverse.
      </p>

      <h2>Layer Responsibilities</h2>
      <ul>
        <li>
          <strong>Entities</strong> &mdash; Enterprise-wide business rules. These are the most
          general and highest-level code. Examples: <code>User</code>, <code>Account</code>,
          <code>Transaction</code>.
        </li>
        <li>
          <strong>Use Cases</strong> &mdash; Application-specific business rules. Orchestrate the
          flow of data to and from entities. Examples: <code>SignInUser</code>,
          <code>GetUserProfile</code>.
        </li>
        <li>
          <strong>Interface Adapters</strong> &mdash; Convert data between use case format and the
          format most convenient for the outer layer. Examples: Repositories, ViewModels,
          presenters, mappers.
        </li>
        <li>
          <strong>Frameworks & Drivers</strong> &mdash; Everything external: Android SDK, Room,
          Retrofit, Jetpack Compose. These are implementation details swapped at the boundary.
        </li>
      </ul>

      <h2>Data Domain Presentation Layers</h2>
      <p>
        In Android, Clean Architecture maps cleanly to modules or packages:
      </p>
      <ul>
        <li>
          <strong>Domain module</strong> &mdash; pure Kotlin, no Android SDK dependencies. Contains
          entities, repository interfaces, and use cases.
        </li>
        <li>
          <strong>Data module</strong> &mdash; depends on Domain. Implements repository interfaces
          using Room, Retrofit, or other data sources.
        </li>
        <li>
          <strong>Presentation module</strong> &mdash; depends on Domain and Data. Contains
          ViewModels and Compose UI. This is the only module that may reference Android framework
          classes.
        </li>
      </ul>

      <Callout type="note" title="Testing Strategy">
        Because the Domain layer has zero framework dependencies, use cases and entities can be
        tested with plain JUnit without Android instrumentation. Interface adapters and frameworks
        require Robolectric or instrumentation tests. Clean Architecture maximizes the portion of
        the codebase that can be tested on the JVM.
      </Callout>

      <CodeBlock
        title="Domain Use Case"
        language="kotlin"
        code={`class GetUserProfile(
    private val repository: UserRepository
) {
    suspend operator fun invoke(userId: String): Result<UserProfile> {
        return repository.getUser(userId).map { entity ->
            UserProfile(
                id = entity.id,
                name = entity.displayName,
                email = entity.email
            )
        }
    }
}`}
      />

      <CodeBlock
        title="Domain Repository Interface"
        language="kotlin"
        code={`interface UserRepository {
    suspend fun getUser(id: String): Result<UserEntity>
    suspend fun saveUser(user: UserEntity): Result<Unit>
}

// Domain module never sees Room or Retrofit.
// Implementation lives in the Data module.`}
      />

      <h2>Boundaries and Dependency Injection</h2>
      <p>
        Boundaries are crossed by injecting dependencies at the composition root. The Data module
        implements the interfaces declared by the Domain module. Hilt or Koin can assemble the
        object graph, but the Domain module itself must remain agnostic of the DI framework.
        Domain interfaces define ports; adapters plug into them.
      </p>

      <QuizCard
        question="In Clean Architecture, which layer is allowed to depend on the Android SDK?"
        options={[
          'Entities',
          'Use Cases',
          'Interface Adapters',
          'Frameworks and Drivers'
        ]}
        correctIndex={3}
        explanation="The Frameworks and Drivers layer is the only layer that may reference Android SDK classes or third-party frameworks. Entities, Use Cases, and Interface Adapters depend inward and must remain pure Kotlin with no framework dependencies."
      />

      <ExerciseCard
        title="Module Separation"
        description="Refactor an existing single-module Android app into three Gradle modules: domain (pure Kotlin), data (Room + Retrofit), and presentation (ViewModel + Compose). Move all business rules into domain use cases and ensure domain has zero dependencies on the data or presentation modules."
        difficulty="Advanced"
        solution={`// app/build.gradle.kts - presentation module
dependencies {
    implementation(project(":domain"))
    implementation(project(":data"))
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose")
    implementation("androidx.navigation:navigation-compose")
}

// domain/build.gradle.kts
dependencies {
    // No Android SDK dependencies here
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test")
}`}
      />

      <h2>Summary</h2>
      <p>
        Clean Architecture partitions an application into four concentric layers: Entities, Use
        Cases, Interface Adapters, and Frameworks. The dependency rule forces dependencies inward.
        Inner layers define interfaces; outer layers implement them. This separation protects
        business logic, enables testability, and allows the delivery mechanism to evolve
        independently.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part7/mvi" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: MVI
        </Link>
        <Link to="/part7/repository" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Repository →
        </Link>
      </div>
    </div>
  )
}
