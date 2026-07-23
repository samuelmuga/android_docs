import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function luetoothPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Bluetooth</h1>

      <h2>Definition</h2>
      <p>
        Bluetooth is a short-range wireless communication standard that allows devices to exchange
        data over short distances using UHF radio waves. Android supports two primary Bluetooth
        profiles: Classic Bluetooth for continuous, high-throughput streams such as audio
        streaming and file transfer, and Bluetooth Low Energy (BLE) for intermittent, low-power
        communication such as beacons, sensors, and health devices.
      </p>

      <h2>Purpose</h2>
      <p>
        Android applications use Bluetooth to connect to external hardware, including headsets,
        wearable devices, car kits, sensors, and peripherals. The platform exposes access through
        <code> BluetoothAdapter</code>, <code>BluetoothDevice</code>, <code>
        BluetoothGattServer</code>, and related classes. Developers must request runtime
        permissions, manage device discovery, handle pairing, and maintain connection state across
        Activity lifecycle events.
      </p>

      <Diagram
        title="Bluetooth Architecture"
        chart={`lowchart TD
    subgraph User Space
        APP[Android Application]
        ADAPTER[BluetoothAdapter]
        MANAGER[BluetoothManager]
        GATT[BluetoothGatt]
    end

    subgraph Framework
        SERVICE[Bluetooth Service]
        STACK[Bluetooth Stack]
        GATT_SVC[GATT Service]
    end

    subgraph Kernel / Firmware
        HAL[Bluetooth HAL]
        DRV[Controller Driver]
        HW[BT Controller]
    end

    APP --> ADAPTER
    ADAPTER --> SERVICE
    SERVICE --> STACK
    STACK --> HAL
    HAL --> DRV
    DRV --> HW

    ADAPTER --> GATT
    GATT --> GATT_SVC

    style ADAPTER fill:#8b5cf6
    style HW fill:#f59e0b`}
      />

      <h2>Permissions</h2>
      <p>
        Bluetooth requires explicit privileges. <code>BLUETOOTH</code> permits basic operations
        such as device discovery and connection. <code>BLUETOOTH_ADMIN</code> is needed to
        initiate discovery and modify adapter state. Starting with Android 6.0, scanning requires
        <code>ACCESS_FINE_LOCATION</code> or <code>ACCESS_COARSE_LOCATION</code> because BLE
        beacons can infer physical location. Android 12 introduced <code>BLUETOOTH_CONNECT</code>
        and <code>BLUETOOTH_SCAN</code> to replace the older coarse permissions for most
        operations.
      </p>

      <h2>Classic Bluetooth: BluetoothAdapter</h2>
      <p>
        The <code>BluetoothAdapter</code> represents the local Bluetooth radio. You obtain an
        instance through <code> BluetoothManager.getAdapter()</code>. To discover devices, call
        <code> startDiscovery()</code>. When a device is found, the system broadcasts
        <code> ACTION_FOUND</code>. To pair, call <code>createBond()</code>. Pairing triggers
        <code> ACTION_BOND_STATE_CHANGED</code> with states <code>BOND_NONE</code> →
        <code>BOND_BONDING</code> → <code>BOND_BONDED</code>. Bluetooth sockets use the RFCOMM
        protocol for stream-oriented connections.
      </p>

      <h2>Kotlin Example: Scanning and Pairing</h2>
      <CodeBlock
        title="Bluetooth Scanning"
        language="kotlin"
        code={`al manager = getSystemService(BluetoothManager::class.java)
val adapter = manager.adapter

val receiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            BluetoothDevice.ACTION_FOUND -> {
                val device = intent.getParcelableExtra<BluetoothDevice>(BluetoothDevice.EXTRA_DEVICE)
                val name = device.name
                val address = device.address
                println("Found \$name at \$address")
            }
            BluetoothAdapter.ACTION_DISCOVERY_FINISHED -> {
                println("Scan complete")
            }
        }
    }
}

registerReceiver(receiver, IntentFilter().apply {
    addAction(BluetoothDevice.ACTION_FOUND)
    addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED)
})

adapter.startDiscovery()

// Pair with a device (deprecated in API 31, use createBond() directly or via companion)
val device: BluetoothDevice = ...
device.createBond()`}
      />

      <h2>Kotlin Example: Bluetooth Socket Connection</h2>
      <CodeBlock
        title="RFCOMM Socket Client"
        language="kotlin"
        code={`rivate const val UUID_SERIAL = "00001101-0000-1000-8000-00805F9B34FB"

fun connectToDevice(device: BluetoothDevice) {
    Thread {
        try {
            val socket = device.createRfcommSocketToServiceRecord(UUID.fromString(UUID_SERIAL))
            socket.connect()

            val input = socket.inputStream.bufferedReader()
            val output = socket.outputStream.bufferedWriter()

            output.write("HELLO\\n")
            output.flush()

            val line = input.readLine()
            println("Received: \$line")

            socket.close()
        } catch (e: IOException) {
            e.printStackTrace()
        }
    }.start()
}`}
      />

      <h2>Kotlin Example: BLE GATT Client</h2>
      <CodeBlock
        title="BLE GATT Client"
        language="kotlin"
        code={`al device: BluetoothDevice = ...
val gatt = device.connectGatt(this, false, object : BluetoothGattCallback() {
    override fun onConnectionStateChange(g: BluetoothGatt, status: Int, newState: Int) {
        if (newState == BluetoothProfile.STATE_CONNECTED) {
            g.discoverServices()
        } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
            g.close()
        }
    }

    override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
        val service = g.getService(UUID.fromString("0000180D-0000-1000-8000-00805F9B34FB"))
        val characteristic = service.getCharacteristic(UUID.fromString("00002A37-0000-1000-8000-00805F9B34FB"))
        g.readCharacteristic(characteristic)
    }

    override fun onCharacteristicRead(g: BluetoothGatt, c: BluetoothGattCharacteristic, status: Int) {
        val heartRate = c.getIntValue(BluetoothGattCharacteristic.FORMAT_UINT8, 0)
        println("Heart rate: \$heartRate")
    }
})`}
      />

      <h2>Java Equivalent</h2>
      <CodeBlock
        language="java"
        java={`luetoothManager manager = (BluetoothManager) getSystemService(BLUETOOTH_SERVICE);
BluetoothAdapter adapter = manager.getAdapter();

BluetoothDevice device = adapter.getRemoteDevice("00:11:22:33:44:55");
BluetoothGatt gatt = device.connectGatt(this, false, new BluetoothGattCallback() {
    @Override
    public void onConnectionStateChange(BluetoothGatt g, int status, int newState) {
        if (newState == BluetoothProfile.STATE_CONNECTED) {
            g.discoverServices();
        }
    }

    @Override
    public void onServicesDiscovered(BluetoothGatt g, int status) {
        BluetoothGattService service = g.getService(UUID.fromString("0000180D-..."));
    }
});`}
      />

      <Callout type="warning" title="Bluetooth Scanning on Android 12+">
        Android 12 introduced runtime permissions BLUETOOTH_CONNECT and BLUETOOTH_SCAN, which
        replace older permissions for most operations. Calling Bluetooth APIs without these
        permissions throws SecurityException even if the app was previously granted BLUETOOTH.
      </Callout>

      <QuizCard
        question="Which permission is required for BLE scanning on Android 6.0 through 11?"
        options={[
          'BLUETOOTH',
          'BLUETOOTH_ADMIN',
          'ACCESS_FINE_LOCATION',
          'INTERNET'
        ]}
        correctIndex={2}
        explanation="On Android 6.0 through 11, BLE scanning requires ACCESS_FINE_LOCATION or ACCESS_COARSE_LOCATION because beacons can be used to infer physical location. Android 12 introduced BLUETOOTH_SCAN as a dedicated permission."
      />

      <ExerciseCard
        title="Heart Rate Monitor Reader"
        description="Build a BLE client that connects to a Heart Rate Service (UUID 0x180D). Read the Heart Rate Measurement characteristic (0x2A37) once per second for 30 seconds, logging each value. Disconnect cleanly after 30 seconds."
        difficulty="Advanced"
        solution={`al heartRateService = UUID.fromString("0000180D-0000-1000-8000-00805F9B34FB")
val hrmChar = UUID.fromString("00002A37-0000-1000-8000-00805F9B34FB")

gatt.getService(heartRateService)?.getCharacteristic(hrmChar)?.let { char ->
    gatt.setCharacteristicNotification(char, true)
    val descriptor = char.getDescriptor(UUID.fromString("00002902-..."))
    descriptor.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
    gatt.writeDescriptor(descriptor)
}`}
      />

      <h2>Summary</h2>
      <p>
        Android Bluetooth supports both Classic and BLE profiles through the
        <code>BluetoothAdapter</code> and <code>BluetoothGatt</code> APIs. Permissions evolved
        significantly in Android 12 to decouple Bluetooth from location inference. Developers must
        request runtime permissions, manage lifecycle-bound receiver registration, handle pairing
        state changes, and close GATT resources properly to avoid leaks.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part11/gsm" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: GSM Telephony
        </Link>
        <Link to="/part11/camera" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Camera →
        </Link>
      </div>
    </div>
  )
}
