import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { MainLayout } from './components/layout'
import { ThemeProvider } from './context/theme-provider'

import HomePage from './pages/home'
import AboutPage from './pages/about'
import Part1fundamentalsArchitectureoverviewPage from './pages/part1-fundamentals/architecture-overview'
import Part1fundamentalsComponentsPage from './pages/part1-fundamentals/components'
import Part1fundamentalsActivitiesPage from './pages/part1-fundamentals/activities'
import Part1fundamentalsFragmentsPage from './pages/part1-fundamentals/fragments'
import Part1fundamentalsServicesPage from './pages/part1-fundamentals/services'
import Part1fundamentalsBroadcastreceiversPage from './pages/part1-fundamentals/broadcast-receivers'
import Part1fundamentalsContentprovidersPage from './pages/part1-fundamentals/content-providers'
import Part1fundamentalsIntentsPage from './pages/part1-fundamentals/intents'
import Part1fundamentalsManifestPage from './pages/part1-fundamentals/manifest'
import Part2architectureLinuxkernelPage from './pages/part2-architecture/linux-kernel'
import Part2architectureHalPage from './pages/part2-architecture/hal'
import Part2architectureNativelibrariesPage from './pages/part2-architecture/native-libraries'
import Part2architectureArtdalvikPage from './pages/part2-architecture/art-dalvik'
import Part2architectureRuntimePage from './pages/part2-architecture/runtime'
import Part2architectureFrameworkPage from './pages/part2-architecture/framework'
import Part2architectureApplicationPage from './pages/part2-architecture/application'
import Part2architectureBinderipcPage from './pages/part2-architecture/binder-ipc'
import Part2architectureZygotePage from './pages/part2-architecture/zygote'
import Part3frameworkViewsystemPage from './pages/part3-framework/view-system'
import Part3frameworkLayoutsPage from './pages/part3-framework/layouts'
import Part3frameworkResourcesPage from './pages/part3-framework/resources'
import Part3frameworkAssetsPage from './pages/part3-framework/assets'
import Part3frameworkStylesPage from './pages/part3-framework/styles'
import Part3frameworkDrawablesPage from './pages/part3-framework/drawables'
import Part3frameworkAnimationPage from './pages/part3-framework/animation'
import Part3frameworkInputPage from './pages/part3-framework/input'
import Part3frameworkWindowPage from './pages/part3-framework/window'
import Part4managersActivitymanagerPage from './pages/part4-managers/activity-manager'
import Part4managersPackagemanagerPage from './pages/part4-managers/package-manager'
import Part4managersNotificationmanagerPage from './pages/part4-managers/notification-manager'
import Part4managersLocationmanagerPage from './pages/part4-managers/location-manager'
import Part4managersConnectivitymanagerPage from './pages/part4-managers/connectivity-manager'
import Part4managersWifimanagerPage from './pages/part4-managers/wifi-manager'
import Part4managersBluetoothmanagerPage from './pages/part4-managers/bluetooth-manager'
import Part4managersCameramanagerPage from './pages/part4-managers/camera-manager'
import Part4managersClipboardmanagerPage from './pages/part4-managers/clipboard-manager'
import Part4managersAudiomanagerPage from './pages/part4-managers/audio-manager'
import Part4managersWindowmanagerPage from './pages/part4-managers/window-manager'
import Part4managersSensormanagerPage from './pages/part4-managers/sensor-manager'
import Part4managersPowermanagerPage from './pages/part4-managers/power-manager'
import Part4managersBatterymanagerPage from './pages/part4-managers/battery-manager'
import Part4managersAlarmmanagerPage from './pages/part4-managers/alarm-manager'
import Part4managersDisplaymanagerPage from './pages/part4-managers/display-manager'
import Part4managersDownloadmanagerPage from './pages/part4-managers/download-manager'
import Part4managersStoragemanagerPage from './pages/part4-managers/storage-manager'
import Part4managersUsbmanagerPage from './pages/part4-managers/usb-manager'
import Part4managersNfcmanagerPage from './pages/part4-managers/nfc-manager'
import Part4managersMediasessionmanagerPage from './pages/part4-managers/media-session-manager'
import Part4managersShortcutmanagerPage from './pages/part4-managers/shortcut-manager'
import Part4managersWallpapermanagerPage from './pages/part4-managers/wallpaper-manager'
import Part4managersTelephonymanagerPage from './pages/part4-managers/telephony-manager'
import Part4managersSubscriptionmanagerPage from './pages/part4-managers/subscription-manager'
import Part4managersTelecommanagerPage from './pages/part4-managers/telecom-manager'
import Part4managersAccessibilitymanagerPage from './pages/part4-managers/accessibility-manager'
import Part4managersBiometricmanagerPage from './pages/part4-managers/biometric-manager'
import Part4managersAccountmanagerPage from './pages/part4-managers/account-manager'
import Part4managersPrintmanagerPage from './pages/part4-managers/print-manager'
import Part4managersDevicepolicymanagerPage from './pages/part4-managers/device-policy-manager'
import Part4managersKeyguardmanagerPage from './pages/part4-managers/keyguard-manager'
import Part4managersCompaniondevicemanagerPage from './pages/part4-managers/companion-device-manager'
import Part5kotlinBasicsPage from './pages/part5-kotlin/basics'
import Part5kotlinCoroutinesPage from './pages/part5-kotlin/coroutines'
import Part5kotlinFlowPage from './pages/part5-kotlin/flow'
import Part5kotlinGenericsPage from './pages/part5-kotlin/generics'
import Part5kotlinDelegationPage from './pages/part5-kotlin/delegation'
import Part5kotlinSealedclassesPage from './pages/part5-kotlin/sealed-classes'
import Part5kotlinExtensionfunctionsPage from './pages/part5-kotlin/extension-functions'
import Part5kotlinDslsPage from './pages/part5-kotlin/dsls'
import Part6composeFundamentalsPage from './pages/part6-compose/fundamentals'
import Part6composeStatePage from './pages/part6-compose/state'
import Part6composeLayoutPage from './pages/part6-compose/layout'
import Part6composeMaterial3Page from './pages/part6-compose/material3'
import Part6composeNavigationPage from './pages/part6-compose/navigation'
import Part6composeAnimationsPage from './pages/part6-compose/animations'
import Part6composePerformancePage from './pages/part6-compose/performance'
import Part6composeTestingPage from './pages/part6-compose/testing'
import Part7architecturepatternsMvvmPage from './pages/part7-architecture-patterns/mvvm'
import Part7architecturepatternsMvpPage from './pages/part7-architecture-patterns/mvp'
import Part7architecturepatternsMviPage from './pages/part7-architecture-patterns/mvi'
import Part7architecturepatternsCleanarchitecturePage from './pages/part7-architecture-patterns/clean-architecture'
import Part7architecturepatternsRepositoryPage from './pages/part7-architecture-patterns/repository'
import Part7architecturepatternsDiPage from './pages/part7-architecture-patterns/di'
import Part8networkingHttprestPage from './pages/part8-networking/http-rest'
import Part8networkingRetrofitPage from './pages/part8-networking/retrofit'
import Part8networkingOkhttpPage from './pages/part8-networking/okhttp'
import Part8networkingWebsocketsPage from './pages/part8-networking/websockets'
import Part8networkingGrpcPage from './pages/part8-networking/grpc'
import Part9databasesRoomPage from './pages/part9-databases/room'
import Part9databasesSqlitePage from './pages/part9-databases/sqlite'
import Part9databasesDatastorePage from './pages/part9-databases/datastore'
import Part9databasesTypeconvertersPage from './pages/part9-databases/type-converters'
import Part9databasesMigrationsPage from './pages/part9-databases/migrations'
import Part10backgroundWorkmanagerPage from './pages/part10-background/workmanager'
import Part10backgroundCoroutinesPage from './pages/part10-background/coroutines'
import Part10backgroundForegroundservicesPage from './pages/part10-background/foreground-services'
import Part10backgroundJobschedulerPage from './pages/part10-background/jobscheduler'
import Part10backgroundAlarmmanagerPage from './pages/part10-background/alarm-manager'
import Part11deviceapisSensorsPage from './pages/part11-device-apis/sensors'
import Part11deviceapisCameraPage from './pages/part11-device-apis/camera'
import Part11deviceapisLocationPage from './pages/part11-device-apis/location'
import Part11deviceapisBluetoothPage from './pages/part11-device-apis/bluetooth'
import Part11deviceapisNfcPage from './pages/part11-device-apis/nfc'
import Part12testingUnittestingPage from './pages/part12-testing/unit-testing'
import Part12testingInstrumentedtestingPage from './pages/part12-testing/instrumented-testing'
import Part12testingUitestingPage from './pages/part12-testing/ui-testing'
import Part12testingComposetestingPage from './pages/part12-testing/compose-testing'
import Part13publishingAppbundlesPage from './pages/part13-publishing/app-bundles'
import Part13publishingPlayconsolePage from './pages/part13-publishing/play-console'
import Part13publishingCicdPage from './pages/part13-publishing/ci-cd'
import Part14projectsWeatherappPage from './pages/part14-projects/weather-app'
import Part14projectsChatappPage from './pages/part14-projects/chat-app'
import Part14projectsNoteappPage from './pages/part14-projects/note-app'
import Part14projectsEcommerceappPage from './pages/part14-projects/ecommerce-app'
import AppendixGlossaryPage from './pages/appendix/glossary'
import AppendixInterviewPage from './pages/appendix/interview'
import AppendixApireferencePage from './pages/appendix/api-reference'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>

          <Route
            path="/"
            element={
              <MainLayout>
                <HomePage />
              </MainLayout>
            }
          />

          <Route
            path="/about"
            element={
              <MainLayout>
                <AboutPage />
              </MainLayout>
            }
          />

          <Route
            path="/part-i"
            element={
              <MainLayout>
                <Part1fundamentalsArchitectureoverviewPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/architecture-overview"
            element={
              <MainLayout>
                <Part1fundamentalsArchitectureoverviewPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/components"
            element={
              <MainLayout>
                <Part1fundamentalsComponentsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/activities"
            element={
              <MainLayout>
                <Part1fundamentalsActivitiesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/fragments"
            element={
              <MainLayout>
                <Part1fundamentalsFragmentsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/services"
            element={
              <MainLayout>
                <Part1fundamentalsServicesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/broadcast-receivers"
            element={
              <MainLayout>
                <Part1fundamentalsBroadcastreceiversPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/content-providers"
            element={
              <MainLayout>
                <Part1fundamentalsContentprovidersPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/intents"
            element={
              <MainLayout>
                <Part1fundamentalsIntentsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part1/manifest"
            element={
              <MainLayout>
                <Part1fundamentalsManifestPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/linux-kernel"
            element={
              <MainLayout>
                <Part2architectureLinuxkernelPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/hal"
            element={
              <MainLayout>
                <Part2architectureHalPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/native-libraries"
            element={
              <MainLayout>
                <Part2architectureNativelibrariesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/art-dalvik"
            element={
              <MainLayout>
                <Part2architectureArtdalvikPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/runtime"
            element={
              <MainLayout>
                <Part2architectureRuntimePage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/framework"
            element={
              <MainLayout>
                <Part2architectureFrameworkPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/application"
            element={
              <MainLayout>
                <Part2architectureApplicationPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/binder-ipc"
            element={
              <MainLayout>
                <Part2architectureBinderipcPage />
              </MainLayout>
            }
          />

          <Route
            path="/part2/zygote"
            element={
              <MainLayout>
                <Part2architectureZygotePage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/view-system"
            element={
              <MainLayout>
                <Part3frameworkViewsystemPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/layouts"
            element={
              <MainLayout>
                <Part3frameworkLayoutsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/resources"
            element={
              <MainLayout>
                <Part3frameworkResourcesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/assets"
            element={
              <MainLayout>
                <Part3frameworkAssetsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/styles"
            element={
              <MainLayout>
                <Part3frameworkStylesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/drawables"
            element={
              <MainLayout>
                <Part3frameworkDrawablesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/animation"
            element={
              <MainLayout>
                <Part3frameworkAnimationPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/input"
            element={
              <MainLayout>
                <Part3frameworkInputPage />
              </MainLayout>
            }
          />

          <Route
            path="/part3/window"
            element={
              <MainLayout>
                <Part3frameworkWindowPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/activity-manager"
            element={
              <MainLayout>
                <Part4managersActivitymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/package-manager"
            element={
              <MainLayout>
                <Part4managersPackagemanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/notification-manager"
            element={
              <MainLayout>
                <Part4managersNotificationmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/location-manager"
            element={
              <MainLayout>
                <Part4managersLocationmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/connectivity-manager"
            element={
              <MainLayout>
                <Part4managersConnectivitymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/wifi-manager"
            element={
              <MainLayout>
                <Part4managersWifimanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/bluetooth-manager"
            element={
              <MainLayout>
                <Part4managersBluetoothmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/camera-manager"
            element={
              <MainLayout>
                <Part4managersCameramanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/clipboard-manager"
            element={
              <MainLayout>
                <Part4managersClipboardmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/audio-manager"
            element={
              <MainLayout>
                <Part4managersAudiomanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/window-manager"
            element={
              <MainLayout>
                <Part4managersWindowmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/sensor-manager"
            element={
              <MainLayout>
                <Part4managersSensormanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/power-manager"
            element={
              <MainLayout>
                <Part4managersPowermanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/battery-manager"
            element={
              <MainLayout>
                <Part4managersBatterymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/alarm-manager"
            element={
              <MainLayout>
                <Part4managersAlarmmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/display-manager"
            element={
              <MainLayout>
                <Part4managersDisplaymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/download-manager"
            element={
              <MainLayout>
                <Part4managersDownloadmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/storage-manager"
            element={
              <MainLayout>
                <Part4managersStoragemanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/usb-manager"
            element={
              <MainLayout>
                <Part4managersUsbmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/nfc-manager"
            element={
              <MainLayout>
                <Part4managersNfcmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/media-session-manager"
            element={
              <MainLayout>
                <Part4managersMediasessionmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/shortcut-manager"
            element={
              <MainLayout>
                <Part4managersShortcutmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/wallpaper-manager"
            element={
              <MainLayout>
                <Part4managersWallpapermanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/telephony-manager"
            element={
              <MainLayout>
                <Part4managersTelephonymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/subscription-manager"
            element={
              <MainLayout>
                <Part4managersSubscriptionmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/telecom-manager"
            element={
              <MainLayout>
                <Part4managersTelecommanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/accessibility-manager"
            element={
              <MainLayout>
                <Part4managersAccessibilitymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/biometric-manager"
            element={
              <MainLayout>
                <Part4managersBiometricmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/account-manager"
            element={
              <MainLayout>
                <Part4managersAccountmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/print-manager"
            element={
              <MainLayout>
                <Part4managersPrintmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/device-policy-manager"
            element={
              <MainLayout>
                <Part4managersDevicepolicymanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/keyguard-manager"
            element={
              <MainLayout>
                <Part4managersKeyguardmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part4/companion-device-manager"
            element={
              <MainLayout>
                <Part4managersCompaniondevicemanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/basics"
            element={
              <MainLayout>
                <Part5kotlinBasicsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/coroutines"
            element={
              <MainLayout>
                <Part5kotlinCoroutinesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/flow"
            element={
              <MainLayout>
                <Part5kotlinFlowPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/generics"
            element={
              <MainLayout>
                <Part5kotlinGenericsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/delegation"
            element={
              <MainLayout>
                <Part5kotlinDelegationPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/sealed-classes"
            element={
              <MainLayout>
                <Part5kotlinSealedclassesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/extension-functions"
            element={
              <MainLayout>
                <Part5kotlinExtensionfunctionsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part5/dsls"
            element={
              <MainLayout>
                <Part5kotlinDslsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/fundamentals"
            element={
              <MainLayout>
                <Part6composeFundamentalsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/state"
            element={
              <MainLayout>
                <Part6composeStatePage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/layout"
            element={
              <MainLayout>
                <Part6composeLayoutPage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/material3"
            element={
              <MainLayout>
                <Part6composeMaterial3Page />
              </MainLayout>
            }
          />

          <Route
            path="/part6/navigation"
            element={
              <MainLayout>
                <Part6composeNavigationPage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/animations"
            element={
              <MainLayout>
                <Part6composeAnimationsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/performance"
            element={
              <MainLayout>
                <Part6composePerformancePage />
              </MainLayout>
            }
          />

          <Route
            path="/part6/testing"
            element={
              <MainLayout>
                <Part6composeTestingPage />
              </MainLayout>
            }
          />

          <Route
            path="/part7/mvvm"
            element={
              <MainLayout>
                <Part7architecturepatternsMvvmPage />
              </MainLayout>
            }
          />

          <Route
            path="/part7/mvp"
            element={
              <MainLayout>
                <Part7architecturepatternsMvpPage />
              </MainLayout>
            }
          />

          <Route
            path="/part7/mvi"
            element={
              <MainLayout>
                <Part7architecturepatternsMviPage />
              </MainLayout>
            }
          />

          <Route
            path="/part7/clean-architecture"
            element={
              <MainLayout>
                <Part7architecturepatternsCleanarchitecturePage />
              </MainLayout>
            }
          />

          <Route
            path="/part7/repository"
            element={
              <MainLayout>
                <Part7architecturepatternsRepositoryPage />
              </MainLayout>
            }
          />

          <Route
            path="/part7/di"
            element={
              <MainLayout>
                <Part7architecturepatternsDiPage />
              </MainLayout>
            }
          />

          <Route
            path="/part8/http-rest"
            element={
              <MainLayout>
                <Part8networkingHttprestPage />
              </MainLayout>
            }
          />

          <Route
            path="/part8/retrofit"
            element={
              <MainLayout>
                <Part8networkingRetrofitPage />
              </MainLayout>
            }
          />

          <Route
            path="/part8/okhttp"
            element={
              <MainLayout>
                <Part8networkingOkhttpPage />
              </MainLayout>
            }
          />

          <Route
            path="/part8/websockets"
            element={
              <MainLayout>
                <Part8networkingWebsocketsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part8/grpc"
            element={
              <MainLayout>
                <Part8networkingGrpcPage />
              </MainLayout>
            }
          />

          <Route
            path="/part9/room"
            element={
              <MainLayout>
                <Part9databasesRoomPage />
              </MainLayout>
            }
          />

          <Route
            path="/part9/sqlite"
            element={
              <MainLayout>
                <Part9databasesSqlitePage />
              </MainLayout>
            }
          />

          <Route
            path="/part9/datastore"
            element={
              <MainLayout>
                <Part9databasesDatastorePage />
              </MainLayout>
            }
          />

          <Route
            path="/part9/type-converters"
            element={
              <MainLayout>
                <Part9databasesTypeconvertersPage />
              </MainLayout>
            }
          />

          <Route
            path="/part9/migrations"
            element={
              <MainLayout>
                <Part9databasesMigrationsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part10/workmanager"
            element={
              <MainLayout>
                <Part10backgroundWorkmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part10/coroutines"
            element={
              <MainLayout>
                <Part10backgroundCoroutinesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part10/foreground-services"
            element={
              <MainLayout>
                <Part10backgroundForegroundservicesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part10/jobscheduler"
            element={
              <MainLayout>
                <Part10backgroundJobschedulerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part10/alarm-manager"
            element={
              <MainLayout>
                <Part10backgroundAlarmmanagerPage />
              </MainLayout>
            }
          />

          <Route
            path="/part11/sensors"
            element={
              <MainLayout>
                <Part11deviceapisSensorsPage />
              </MainLayout>
            }
          />

          <Route
            path="/part11/camera"
            element={
              <MainLayout>
                <Part11deviceapisCameraPage />
              </MainLayout>
            }
          />

          <Route
            path="/part11/location"
            element={
              <MainLayout>
                <Part11deviceapisLocationPage />
              </MainLayout>
            }
          />

          <Route
            path="/part11/bluetooth"
            element={
              <MainLayout>
                <Part11deviceapisBluetoothPage />
              </MainLayout>
            }
          />

          <Route
            path="/part11/nfc"
            element={
              <MainLayout>
                <Part11deviceapisNfcPage />
              </MainLayout>
            }
          />

          <Route
            path="/part12/unit-testing"
            element={
              <MainLayout>
                <Part12testingUnittestingPage />
              </MainLayout>
            }
          />

          <Route
            path="/part12/instrumented-testing"
            element={
              <MainLayout>
                <Part12testingInstrumentedtestingPage />
              </MainLayout>
            }
          />

          <Route
            path="/part12/ui-testing"
            element={
              <MainLayout>
                <Part12testingUitestingPage />
              </MainLayout>
            }
          />

          <Route
            path="/part12/compose-testing"
            element={
              <MainLayout>
                <Part12testingComposetestingPage />
              </MainLayout>
            }
          />

          <Route
            path="/part13/app-bundles"
            element={
              <MainLayout>
                <Part13publishingAppbundlesPage />
              </MainLayout>
            }
          />

          <Route
            path="/part13/play-console"
            element={
              <MainLayout>
                <Part13publishingPlayconsolePage />
              </MainLayout>
            }
          />

          <Route
            path="/part13/ci-cd"
            element={
              <MainLayout>
                <Part13publishingCicdPage />
              </MainLayout>
            }
          />

          <Route
            path="/part14/weather-app"
            element={
              <MainLayout>
                <Part14projectsWeatherappPage />
              </MainLayout>
            }
          />

          <Route
            path="/part14/chat-app"
            element={
              <MainLayout>
                <Part14projectsChatappPage />
              </MainLayout>
            }
          />

          <Route
            path="/part14/note-app"
            element={
              <MainLayout>
                <Part14projectsNoteappPage />
              </MainLayout>
            }
          />

          <Route
            path="/part14/ecommerce-app"
            element={
              <MainLayout>
                <Part14projectsEcommerceappPage />
              </MainLayout>
            }
          />

          <Route
            path="/glossary"
            element={
              <MainLayout>
                <AppendixGlossaryPage />
              </MainLayout>
            }
          />

          <Route
            path="/interview"
            element={
              <MainLayout>
                <AppendixInterviewPage />
              </MainLayout>
            }
          />

          <Route
            path="/api-reference"
            element={
              <MainLayout>
                <AppendixApireferencePage />
              </MainLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
