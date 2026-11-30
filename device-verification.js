const { release } = require("node:os");

function supportsWindowsHello() {
  return process.platform === "win32" && Number(release().split(".")[2]) >= 22000;
}

class WindowsHelloStatus extends Error {}
let verificationApi;
function getVerificationApi() {
  if (verificationApi) return verificationApi;
  const { DynWinRtType, DynWinRtValue } = require("@microsoft/dynwinrt");
  const { DynCom, DynComUnsafe, DynComMethodSig, WinGuid } = require("@microsoft/dynwinrt/com/unsafe");
  // Chromium already owns the Windows UI thread as an STA. Match its COM apartment.
  DynCom.initialize(0);
  const result = DynWinRtType.enumType("Windows.Security.Credentials.UI.UserConsentVerificationResult",
    ["Verified", "DeviceNotPresent", "NotConfiguredForUser", "DisabledByPolicy", "DeviceBusy", "RetriesExhausted", "Canceled"],
    [0, 1, 2, 3, 4, 5, 6]);
  const operation = DynWinRtType.iAsyncOperation(result);
  const interopId=WinGuid.parse("39e050c3-4e74-441a-8dc0-b81104df949c");
  const interop = DynComUnsafe.registerIInspectableInterface("IUserConsentVerifierInterop",interopId);
  interop.addMethodAt(6, "RequestVerificationForWindowAsync", new DynComMethodSig()
    .addIn(DynComUnsafe.unclassifiedPointerType())
    .addIn(DynCom.hstringType())
    .addIn(DynComUnsafe.unclassifiedPointerType())
    .addOut(DynComUnsafe.ownedComOutputType())
    .returnsVoid());
  const request = interop.method(6);
  verificationApi = async (window, message) => {
    const factory = DynWinRtValue.activationFactory("Windows.Security.Credentials.UI.UserConsentVerifier");
    let owner, raw, operationObject, pending;
    try {
      owner=factory.cast(interopId);
      DynCom.bindComObject(owner);
      const handle = DynComUnsafe.handleValue(window.getNativeWindowHandle());
      raw = request.invoke(owner, [
        DynComUnsafe.pointer(handle), DynCom.hstring(message), DynComUnsafe.iidPointer(operation.iid()),
      ]);
      operationObject=DynCom.adoptComPointer(raw, operation.iid());
      pending = DynCom.projectWinRtAsync(operationObject, operation);
      const outcome=(await pending.toPromise()).toNumber();
      if(outcome===0)return true;
      if(outcome===6)return false;
      const messages={1:"Windows Hello did not find a verification device.",2:"Set up Windows Hello for this Windows user first.",3:"Windows policy has disabled Windows Hello.",4:"Windows Hello is busy. Try again.",5:"Windows Hello verification attempts were exhausted."};
      throw new WindowsHelloStatus(messages[outcome]||"Windows Hello returned an unknown result.");
    } finally {
      pending?.release();
      operationObject?.release();
      raw?.release();
      owner?.release();
      factory.release();
    }
  };
  return verificationApi;
}

async function verifyDevice(window, message) {
  if (!supportsWindowsHello()) throw new Error("Windows Hello recovery requires Windows 11.");
  try {
    return await getVerificationApi()(window, message);
  } catch (error) {
    if(error instanceof WindowsHelloStatus)throw error;
    console.error("Windows Hello verification failed:", error.message);
    throw new Error("Windows Hello is unavailable on this device.");
  }
}

module.exports = { supportsWindowsHello, verifyDevice };
