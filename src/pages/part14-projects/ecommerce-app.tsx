import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function EcommerceAppPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>E-Commerce Application Project</h1>

      <h2>Definition</h2>
      <p>
        An e-commerce application requires a product catalog, shopping cart, user
        authentication, and checkout integration. This project demonstrates MVVM architecture,
        Room for cart persistence, Retrofit for product API communication, and Compose for a
        responsive shopping interface.
      </p>

      <h2>Purpose</h2>
      <p>
        E-commerce apps must balance rich user experience with data integrity and offline
        resilience. Users expect instant product browsing, persistent carts, and reliable
        checkout flows even on flaky networks. This project teaches product catalog caching,
        cart state management, secure payment tokenization, and background sync for order
        confirmation.
      </p>

      <Diagram
        title="E-Commerce App Architecture"
        chart={`flowchart TD
    UI[Compose UI] -->|observes| VM[CartViewModel / ProductViewModel]
    VM -->|executes| UC[CheckoutUseCase / FetchProductsUseCase]
    UC -->|reads| REPO[AppRepository]
    REPO -->|products| API[Retrofit / OpenAPI]
    REPO -->|cart| ROOM[Room Cart Database]
    REPO -->|auth| AUTH[Firebase Auth / Session]
    API -->|list| PROD[Products JSON]
    ROOM -->|persist| CART[Cart Entities]
    AUTH -->|session| USER[User Profile]

    style UI fill:#06b6d4
    style REPO fill:#f59e0b
    style API fill:#8b5cf6
    style ROOM fill:#10b981`}
      />

      <h2>Product Catalog</h2>
      <p>
        The product catalog fetches items from a REST API using Retrofit. Products are cached
        in Room to support offline browsing, search, and lightweight offline sorting. The
        UI renders categories in a horizontal scroll and products in a staggered grid.
      </p>

      <CodeBlock
        title="Product API Service"
        language="kotlin"
        code={`interface ShopApiService {
    @GET("products")
    suspend fun getProducts(
        @Query("category") category: String?,
        @Query("page") page: Int,
        @Query("limit") limit: Int
    ): List<ProductDto>

    @GET("products/{id}")
    suspend fun getProduct(@Path("id") id: String): ProductDto

    @POST("products/search")
    suspend fun searchProducts(@Body query: SearchQuery): List<ProductDto>
}`}
      />

      <h2>Retrofit Configuration</h2>
      <p>
        Retrofit converts HTTP APIs into Kotlin interfaces. Use a shared <code>OkHttpClient</code>
        with logging, timeout, and caching interceptors. The repository maps DTOs to domain
        models and stores them in Room for offline resilience.
      </p>

      <CodeBlock
        title="Retrofit and Repository Setup"
        language="kotlin"
        code={`object RetrofitClient {
    private const val BASE_URL = "https://api.shop.example/v1/"

    val instance: ShopApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .addConverterFactory(GsonConverterFactory.create())
            .client(
                OkHttpClient.Builder()
                    .addInterceptor(HttpLoggingInterceptor().apply {
                        level = HttpLoggingInterceptor.Level.BODY
                    })
                    .connectTimeout(30, TimeUnit.SECONDS)
                    .readTimeout(30, TimeUnit.SECONDS)
                    .build()
            )
            .build()
            .create(ShopApiService::class.java)
    }
}

class ProductRepository(private val api: ShopApiService, private val dao: ProductDao) {
    suspend fun fetchFeaturedProducts(): Flow<List<Product>> = flow {
        val dtos = api.getProducts(category = null, page = 1, limit = 20)
        emit(dtos.map { it.toProduct() }.also { dao.insertAll(it.map { p -> p.toEntity() }) })
    }.flowOn(Dispatchers.IO)
}`}
      />

      <h2>Cart Management</h2>
      <p>
        The shopping cart is stored locally in Room. Each cart item references a product ID,
        quantity, selected variant, and applied discount. The ViewModel exposes the current
        cart total, item count, and checkout readiness state. Adding or removing items triggers
        a recomposition of the CartScreen.
      </p>

      <CodeBlock
        title="Cart Entity and DAO"
        language="kotlin"
        code={`@Entity(tableName = "cart_items", indices = [Index("productId")])
data class CartItemEntity(
    @PrimaryKey val cartItemId: String,
    val productId: String,
    val name: String,
    val price: Double,
    val quantity: Int,
    val imageUrl: String,
    val variant: String? = null
)

@Dao
interface CartDao {
    @Query("SELECT * FROM cart_items")
    fun observeAll(): Flow<List<CartItemEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(item: CartItemEntity)

    @Query("DELETE FROM cart_items WHERE cartItemId = :id")
    suspend fun delete(id: String)

    @Query("DELETE FROM cart_items")
    suspend fun clear()
}`}
      />

      <h2>Checkout Flow</h2>
      <p>
        The checkout flow validates cart contents, applies discount codes, requests shipping
        and payment information, and submits the order to the backend. Payment integration is
        provided by the Google Pay API or a third-party payment SDK. The repository orchestrates
        the final HTTP POST while providing rollback if the payment or order API fails.
      </p>

      <Diagram
        title="Checkout State Machine"
        chart={`stateDiagram-v2
    [*] --> CartReview
    CartReview --> ShippingInfo
    ShippingInfo --> Payment
    Payment --> Confirming: Payment authorized
    Payment --> CartReview: Payment failed
    Confirming --> Success: Order created
    Confirming --> Error: API failed
    Error --> CartReview: Retry

    note right of Payment: Stripe / Google Pay tokenization
    note right of Confirming: Backend POST /orders`}
      />

      <CodeBlock
        title="Checkout and Payment"
        language="kotlin"
        code={`class CheckoutViewModel(
    private val orderApi: OrderApiService,
    private val cartDao: CartDao
) : ViewModel() {
    private val _state = MutableStateFlow<CheckoutState>(CheckoutState.CartReview)
    val state: StateFlow<CheckoutState> = _state.asStateFlow()

    fun submitOrder(shippingAddress: Address, paymentToken: String) {
        viewModelScope.launch {
            _state.value = CheckoutState.Confirming
            val cartItems = cartDao.getAll().first()
            val request = OrderRequest(cartItems, shippingAddress, paymentToken)

            try {
                val order = orderApi.createOrder(request)
                cartDao.clear()
                _state.value = CheckoutState.Success(order.id)
            } catch (e: Exception) {
                _state.value = CheckoutState.Error(e.message ?: "Order failed")
            }
        }
    }
}`}
      />

      <h2>Payment Integration</h2>
      <p>
        Payment processing requires PCI compliance. Google Pay API handles card tokenization
        without the app touching raw card details. The flow returns a payment token to the
        backend, which confirms the charge. Alternatively, Stripe SDK provides
        <code>PaymentSheet</code> for a native checkout experience with Google Pay, card, and
        link options.
      </p>

      <CodeBlock
        title="Google Pay Integration"
        language="kotlin"
        code={`class PaymentLauncher(
    private val activity: ComponentActivity,
    private val paymentsClient: PaymentsClient
) {
    fun launchPayment(total: Long, currency: String) {
        val request = PaymentDataRequest.fromJson(PaymentConfiguration().json)
        val future = AutoResolveHelper.resolveTask(
            paymentsClient.loadPaymentData(request),
            activity, LOAD_PAYMENT_DATA_REQUEST_CODE
        )
    }
}`}
      />

      <h2>MVVM Data Flow</h2>
      <p>
        The ViewModel consumes use cases and exposes <code>StateFlow</code> values. The Compose
        UI collects these flows with <code>collectAsStateWithLifecycle</code>. User events
        dispatch to the ViewModel, which updates state and triggers repository operations. Room
        persists the cart; Retrofit communicates with the backend.
      </p>

      <CodeBlock
        title="Product Screen ViewModel"
        language="kotlin"
        code={`class ProductListViewModel(
    private val fetchProductsUseCase: FetchProductsUseCase
) : ViewModel() {
    private val _products = MutableStateFlow<List<Product>>(emptyList())
    val products: StateFlow<List<Product>> = _products.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    fun loadProducts(category: String?) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                _products.value = fetchProductsUseCase(category)
            } finally {
                _isLoading.value = false
            }
        }
    }
}`}
      />

      <Callout type="tip" title="Cart Persistence">
        Use Room for cart persistence rather than in-memory collections. In-memory carts are
        lost on process death, navigation away, or app upgrades. Room ensures the cart survives
        configuration changes and process recreation while enabling offline cart management.
      </Callout>

      <QuizCard
        question="Why is Room preferred over in-memory collections for the shopping cart?"
        options={['It is faster to query', 'It survives process death and configuration changes', 'It reduces network usage', 'It requires less code']}
        correctIndex={1}
        explanation="Room persists data across process death, configuration changes, and app upgrades. In-memory collections are lost when the process is killed, making them unreliable for a shopping cart."
      />

      <QuizCard
        question="What is the primary role of Retrofit in this architecture?"
        options={['Local database caching', 'Type-safe HTTP client for product API calls', 'Push notification delivery', 'Payment tokenization']}
        correctIndex={1}
        explanation="Retrofit converts HTTP APIs into type-safe Kotlin interfaces, handling request construction, API communication, and JSON serialization."
      />

      <ExerciseCard
        title="Product Search with Paging 3"
        description="Integrate Paging 3 with Retrofit and Room to display a paginated product catalog. Implement search by keyword using a PagingSource that queries the local Room database with full-text search."
        difficulty="Intermediate"
        solution={`class ProductPagingSource(
    private val dao: ProductDao,
    private val query: String
) : PagingSource<Int, ProductEntity>() {
    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, ProductEntity> {
        val page = params.key ?: 0
        val products = dao.searchProducts(query, params.loadSize, page * params.loadSize)
        return LoadResult.Page(
            data = products,
            prevKey = if (page == 0) null else page - 1,
            nextKey = if (products.isEmpty()) null else page + 1
        )
    }
}`}
      />

      <ExerciseCard
        title="Order Confirmation with WorkManager"
        description="After the user submits an order, enqueue a WorkManager job to verify the order status with the backend. If the order is not confirmed after 24 hours, retry with exponential backoff."
        difficulty="Advanced"
        solution={`class OrderConfirmWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        val orderId = inputData.getString("order_id") ?: return Result.failure()
        return try {
            val status = orderApi.getOrderStatus(orderId)
            if (status == "CONFIRMED") Result.success()
            else Result.retry()
        } catch (e: Exception) { Result.retry() }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        An e-commerce application requires MVVM separation, persistent cart management, and
        reliable network communication. Retrofit transports product data to a Room cache,
        ensuring offline browsing. The checkout flow orchestrates shipping, payment, and order
        submission with rollback on failure. Compose renders the catalog and cart reactively,
        while the backend validates totals to maintain integrity.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part14/chat-app" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Chat Application
        </Link>
        <Link to="/" className="text-primary hover:text-primary-dark text-sm font-medium">
          Back to Home
        </Link>
      </div>
    </div>
  )
}
