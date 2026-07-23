import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function BluetoothManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Bluetooth Manager</h1>

      <h2>Definition</h2>
      <p>
        BluetoothManager is the system service that provides access to the Bluetooth adapter and
        Bluetooth LE scanning stack. It exposes BluetoothAdapter, BluetoothDevice, and
        BluetoothLeScanner. Apps interact with these APIs to enable Bluetooth, discover devices,
        and perform BLE advertising or GATT operations.
      </p>

      <h2>Purpose</h2>
      <p>
        Bluetooth enables proximity-based communication with BLE peripherals, audio devices,
        and hardware profiles such as HID and A2DP. The framework separates adapter management
        (on/off, state, discovery) from LE scans and classic profile connections, allowing apps
        to adopt BLE without requesting unnecessary classic permissions.
      </p>

      <Diagram
        title="Bluetooth Classic and BLE Paths"
        chart={`lowchart TD
    APP[Application] --> BM[BluetoothManager]
    BM --> BA[BluetoothAdapter]
    BM --> BLES[BluetoothLeScanner]

    BA --> RFCOMM[RFCOMM / A2DP / HID]
    BLES --> ADAPTER[BLE Controller]
    ADAPTER --> PERIPH[Peripheral Device]

    APP --> SCAN[startLeScan / scan]
    BLES --> SCAN
    SCAN --> CF[ScanCallback]

    style BM fill:#8b5cf6
    style BA fill:#06b6d4
    style BLES fill:#10b981`}
      />

      <h2>Adapter State and Permissions</h2>
      <p>
        BluetoothAdapter.isEnabled reports adapter state. Enabling requires CHANGE_BLUETOOTH_STATE
        on Android 12 and earlier, but starting with Android 13, apps must request BLUETOOTH_CONNECT.
        BluetoothLeScanner additionally requires BLUETOOTH_SCAN and ACCESS_FINE_LOCATION for
        filtered or unfiltered BLE scans. When targeting Android 13, these are runtime permissions;
        the system rejects unauthorized scan calls with SecurityException.
      </p>

      <CodeBlock
        title="BLE Scan and Device Discovery"
        language="kotlin"
        code={`lass BleScanner(private val context: Context) {
    private lateinit var bluetoothManager: BluetoothManager
    private lateinit var bluetoothLeScanner: BluetoothLeScanner
    private val scanResults = mutableMapOf<String, ScanResult>()

    fun init() {
        bluetoothManager = context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
        val adapter = bluetoothManager.adapter
        if (adapter != null && adapter.isEnabled) {
            bluetoothLeScanner = adapter.bluetoothLeScanner
        }
    }

    fun startScan(filter: ScanFilter? = null) {
        val settings = ScanSettings.Builder()
            .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY)
            .build()

        val filters = if (filter != null) listOf(filter) else emptyList()
        bluetoothLeScanner.startScan(filters, settings, scanCallback)
    }

    fun stopScan() {
        bluetoothLeScanner.stopScan(scanCallback)
    }

    private val scanCallback = object : ScanCallback() {
        override fun onScanResult(callbackType: Int, result: ScanResult) {
            val device = result.device
            scanResults[device.address] = result
        }

        override fun onScanFailed(errorCode: Int) {
            Log.e("BleScan", "Failed: \$errorCode")
        }
    }
}`}
      />

      <h2>State Changes and Classic Bluetooth</h2>
      <p>
        BluetoothAdapter.ACTION_STATE_CHANGED broadcasts transitions among STATE_OFF, STATE_TURNING_ON,
        STATE_ON, STATE_TURNING_OFF. Apps registering a BroadcastReceiver for this intent can pause
       scanning or display adapter state. Classic profile connections use BluetoothDevice.connectGatt()
        for GATT or createBond() for pairing. Bond state changes arrive via
        BluetoothDevice.ACTION_BOND_STATE_CHANGED.
      </p>

      <h2>BLE Advertising</h2>
      <p>
        BluetoothLeAdvertiser enables the device to broadcast advertisements to nearby scanners.
        Advertising requires BLUETOOTH_ADVERTISE on Android 13+ and works only while the app
        is in the foreground on many devices. AdvertiseData specifies includeDeviceName,
        includeTxPowerLevel, and manufacturer-specific data. AdvertiseSettings controls mode,
        tx power level, and connectable status. Callback reports ADVERTISE_SUCCESS or
        ADVERTISE_FAILED_TOO_MANY_ADVERTISERS.
      </p>

      <CodeBlock
        title="BLE Advertising"
        language="kotlin"
        code={`al advertiser = bluetoothManager.adapter.bluetoothLeAdvertiser
val settings = AdvertiseSettings.Builder()
    .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
    .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
    .setConnectable(true)
    .build()

val data = AdvertiseData.Builder()
    .setIncludeDeviceName(true)
    .addManufacturerData(0x004C, byteArrayOf(0x01, 0x02, 0x03))
    .build()

advertiser.startAdvertising(settings, data, advertiseCallback)

private val advertiseCallback = object : AdvertiseCallback() {
    override fun onStartSuccess(settingsInEffect: AdvertiseSettings) {
        Log.d("BLE", "Advertising started")
    }

    override fun onStartFailure(errorCode: Int) {
        Log.e("BLE", "Advertising failed: \$errorCode")
    }
}`}
      />

      <h2>Classic Bluetooth Profiles and GATT Client</h2>
      <p>
        Beyond BLE, BluetoothAdapter listens for ACTION_STATE_CHANGED and ACTION_CONNECTION_STATE_CHANGED.
        Apps that need A2DP audio streaming use AudioManager.setBluetoothA2dpDeviceConnected(),
        while HID profiles require the host-side HID device profile. GATT client operations
        use BluetoothGatt and BluetoothGattCallback, where services and characteristics are
        discovered asynchronously after onConnectionStateChange() enters STATE_CONNECTED.
        Reliable GATT clients queue read/write requests to prevent callback overlap.
      </p>

      <Callout type="warning" title="Location and Background Scans">
        Android 12 requires ACCESS_FINE_LOCATION for BLE scan results when filters reference
        device names or addresses. On Android 13, BLUETOOTH_SCAN replaces location as the scan
        permission, but apps must still declare ACCESS_FINE_LOCATION for legacy scan behavior or
        when scanning for unbound devices. Background scan throttling limits non-foreground apps
        to a few scans per hour.
      </Callout>

      <QuizCard
        question="Which permission is required to start a BLE scan on Android 13?"
        options={[
          'ACCESS_FINE_LOCATION',
          'BLUETOOTH_SCAN',
          'BLUETOOTH_CONNECT',
          'CHANGE_BLUETOOTH_STATE'
        ]}
        correctIndex={1}
        explanation="BLUETOOTH_SCAN is the runtime permission required to discover BLE devices on Android 13 and above. BLUETOOTH_CONNECT is for classic profiles, and ACCESS_FINE_LOCATION is no longer solely sufficient on newer platform versions."
      />

      <ExerciseCard
        title="GATT Heart Rate Reader"
        description="Scan for Heart Rate Service devices, connect via BluetoothGatt, and read the Heart Rate Measurement characteristic. Log each measurement in bpm and handle disconnection gracefully with automatic reconnect."
        difficulty="Advanced"
        solution={`lass HeartRateClient(private val device: BluetoothDevice) {
    private var gatt: BluetoothGatt? = null
    private val hrCharacteristic = UUID.fromString("00002a37-0000-1000-8000-00805f9b34fb")

    fun connect(context: Context) {
        gatt = device.connectGatt(context, false, gattCallback)
    }

    private val gattCallback = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
            if (newState == BluetoothProfile.STATE_CONNECTED) {
                gatt.discoverServices()
            } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                gatt.close()
            }
        }

        override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
            val service = gatt.getService(UUID.fromString("0000180d-0000-1000-8000-00805f9b34fb"))
            service?.getCharacteristic(hrCharacteristic)?.let { char ->
                gatt.setCharacteristicNotification(char, true)
            }
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        BluetoothManager provides the surface area for both classic and BLE communication. Secure
        scan implementations require explicit runtime permissions, and state changes must be
        observed to coordinate UI transitions. For sustained BLE interaction, prefer Google's
        Nearby Connections or custom GATT profiles with reconnection logic.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/biometric-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Biometric Manager
        </Link>
        <Link to="/part4/camera-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Camera Manager →
        </Link>
      </div>
    </div>
  )
}
