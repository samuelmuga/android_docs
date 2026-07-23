import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function UsbManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>USB Manager</h1>

      <h2>Definition</h2>
      <p>
        UsbManager is a system service that provides access to USB host mode and accessory mode
        operations. It enumerates connected USB devices, grants permission dispatch for device
        access, and opens UsbDeviceConnection and UsbAccessory interfaces for bulk, interrupt,
        and control transfers.
      </p>

      <h2>Purpose</h2>
      <p>
        Android devices operating in USB host mode can communicate with peripherals through the
        Android Open Accessory (AOA) protocol or USB host protocol. UsbManager enables developers
        to detect USB devices, negotiate permission, and perform data exchanges with custom
        hardware without requiring the Android Debug Bridge (ADB).
      </p>

      <Diagram
        title="USB Host Communication Flow"
        chart={`flowchart TD
    DEV[USB Peripheral] --> USB[USB Physical Layer]
    USB --> HM[Host Controller]
    HM --> UM[UsbManager]
    UM --> APP[Application]

    APP --> RP[requestPermission]
    UM --> RP
    RP --> UDC[UsbDeviceConnection]
    UDC --> BT[bulkTransfer / controlTransfer]

    style UM fill:#8b5cf6
    style UDC fill:#06b6d4
    style BT fill:#10b981`}
      />

      <h2>UsbDevice and UsbAccessory</h2>
      <p>
        UsbDevice represents a host-mode peripheral. It exposes vendor ID, product ID, and
        interface list. UsbAccessory represents a connected AOA accessory. The UsbManager
        broadcasts ACTION_USB_DEVICE_ATTACHED and ACTION_USB_ACCESSORY_ATTACHED intents when
        new hardware appears.
      </p>

      <h2>Permission Model</h2>
      <p>
        Prior to communicating with a UsbDevice, the app must hold UsbManager permission. The
        system displays a chooser dialog via UsbManager.requestPermission(). Apps may also
        pre-register a device filter using UsbDeviceFilter in the manifest to receive an automatic
        permission prompt. Permission survives device detach but not full reboots.
      </p>

      <CodeBlock
        title="Permission and Connection"
        language="kotlin"
        code={`class UsbHostActivity : AppCompatActivity() {
    private lateinit var usbManager: UsbManager

    private val permissionIntent = PendingIntent.getBroadcast(
        this, 0, Intent(ACTION_USB_PERMISSION), PendingIntent.FLAG_IMMUTABLE
    )

    private val usbReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when (intent.action) {
                ACTION_USB_PERMISSION -> {
                    val device = intent.getParcelableExtra<UsbDevice>(UsbManager.EXTRA_DEVICE)
                    if (intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)) {
                        device?.let { openDevice(it) }
                    }
                }
                UsbManager.ACTION_USB_DEVICE_ATTACHED -> {
                    val device = intent.getParcelableExtra<UsbDevice>(UsbManager.EXTRA_DEVICE)
                    device?.let { requestPermission(it) }
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        usbManager = getSystemService(Context.USB_SERVICE) as UsbManager

        val filter = IntentFilter(ACTION_USB_PERMISSION).apply {
            addAction(UsbManager.ACTION_USB_DEVICE_ATTACHED)
            addAction(UsbManager.ACTION_USB_DEVICE_DETACHED)
        }
        registerReceiver(usbReceiver, filter)
    }

    private fun requestPermission(device: UsbDevice) {
        usbManager.requestPermission(device, permissionIntent)
    }

    private fun openDevice(device: UsbDevice) {
        usbManager.openDevice(device)?.use { connection ->
            val endpoint = device.getInterface(0).getEndpoint(0)
            val buffer = ByteArray(endpoint.maxPacketSize)
            connection.bulkTransfer(endpoint, buffer, buffer.size, 1000)
        }
    }
}`}
      />

      <h2>Bulk and Control Transfers</h2>
      <p>
        UsbDeviceConnection.bulkTransfer() transfers data to or from a bulk endpoint. It
        blocks until the transfer completes or times out. controlTransfer() is used for control
        endpoint operations such as reading descriptors or sending vendor-specific requests.
        For high-throughput data, consider using the UsbRequest API, which operates asynchronously
        via kernel buffers.
      </p>

      <h2>Android Open Accessory Protocol</h2>
      <p>
        AOA defines a protocol where an external USB host powers and communicates with the Android
        device. The handshake involves sending accessory protocol strings via controlTransfer()
        to request ID. AOA 2.0 adds audio input/output and HID support. The host broadcasts
        android.hardware.usb.action.USB_ACCESSORY_ATTACHED when it identifies an Android device
        in accessory mode.
      </p>

      <h2>Device Filtering in Manifest</h2>
      <p>
        Apps declare supported USB devices through meta-data tags in the AndroidManifest XML.
        A <code>&lt;usb-device&gt;</code> tag lists vendor ID, product ID, and class codes. The
        system uses these filters to show the permission chooser selectively. Devices without a
        matching filter still attach, but automatic permission prompts are suppressed. This
        mechanism works for both host devices and accessories.
      </p>

      <CodeBlock
        title="Manifest Device Filter"
        language="kotlin"
        code={`<!-- Declare in AndroidManifest.xml -->
<activity ...>
    <intent-filter>
        <action android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED"/>
    </intent-filter>
    <meta-data
        android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED"
        android:resource="@xml/device_filter"/>
</activity>

// res/xml/device_filter.xml
<resources>
    <usb-device vendor-id="1155" product-id="22336" />
</resources>`}
      />

      <h2>UsbRequest Asynchronous I/O</h2>
      <p>
        UsbRequest operates asynchronously on a dedicated kernel thread, avoiding the main-thread
        blocking behavior of bulkTransfer(). The app initializes the request with
        initialize(), queues it on an endpoint, and waits for completion in a callback or
        condition variable. This model is essential for sustaining high bitrates such as isochronous
        video or bulk sensor streams.
      </p>

      <Callout type="note" title="Host vs Accessory">
        Devices with USB-C connectors acting as USB accessories use AOA 2.0 or higher. The Android
        device is the USB host in this case. Conversely, when the Android device is the accessory
        (connected to a USB host), it uses the AOA protocol to enumerate as a peripheral. UsbManager
        has separate API surfaces for each role via getAccessoryList() and getDeviceList().
      </Callout>

      <QuizCard
        question="Which method must be called before performing bulkTransfer() on a UsbDevice?"
        options={[
          'UsbManager.openDevice()',
          'UsbManager.requestPermission()',
          'UsbDevice.getDeviceId()',
          'UsbDeviceConnection.claimInterface()'
        ]}
        correctIndex={0}
        explanation="UsbManager.openDevice() returns a UsbDeviceConnection after the system has granted permission. Before bulkTransfer(), the app should also claim the interface via claimInterface() and select the appropriate endpoint."
      />

      <ExerciseCard
        title="Serial Port Bridge"
        description="Use UsbManager to communicate with a CDC-ACM USB serial device. Implement connection, interface claim, bulk reads, and clean teardown on detach. Log byte counts and latency."
        difficulty="Advanced"
        solution={`class SerialBridge(private val device: UsbDevice, private val conn: UsbDeviceConnection) {
    private var endpointIn: UsbEndpoint? = null
    private var endpointOut: UsbEndpoint? = null

    fun setup() {
        val intf = device.getInterface(0)
        conn.claimInterface(intf, true)
        endpointIn = intf.getEndpoint(0)
        endpointOut = intf.getEndpoint(1)
    }

    fun readLine(): String {
        val buf = ByteArray(64)
        val read = endpointIn?.let { conn.bulkTransfer(it, buf, buf.size, 500) } ?: 0
        return String(buf, 0, read, Charsets.US_ASCII)
    }

    fun write(data: ByteArray) {
        endpointOut?.let { conn.bulkTransfer(it, data, data.size, 500) }
    }

    fun release() {
        conn.releaseInterface(device.getInterface(0))
        conn.close()
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        UsbManager bridges Android apps to external USB hardware. Mastery of the permission model,
        interface claim, and transfer APIs allows robust communication with custom peripherals.
        Always register a BroadcastReceiver for ACTION_USB_DEVICE_DETACHED so resources can be
        reclaimed cleanly.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/telephony-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Telephony Manager
        </Link>
        <Link to="/part4/wallpaper-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Wallpaper Manager →
        </Link>
      </div>
    </div>
  )
}
