import variant from "@jitl/quickjs-wasmfile-release-sync";
import {
  newQuickJSWASMModuleFromVariant,
  type QuickJSHandle,
} from "quickjs-emscripten-core";

/**
 * Runs a component, the source of its .mjs, on `data` in QuickJS: no file, no
 * network, no process, no import, and its memory capped; render's timeout
 * stops an endless loop. Its one host API is `Bun.randomUUIDv7()`.
 *
 * A module of its own each time: QuickJS may abort while freeing a runtime a
 * component broke (a stack overflow does), and an aborted module is dead.
 */
const runComponent = async (
  source: string,
  data: string,
  lang?: string,
  memory = 32 * 1024 * 1024,
) => {
  const runtime = (await newQuickJSWASMModuleFromVariant(variant)).newRuntime();
  runtime.setMemoryLimit(memory);
  runtime.setMaxStackSize(1024 * 1024);
  runtime.setModuleLoader((name) => ({
    error: new Error(`${name}: a component cannot import`),
  }));
  const vm = runtime.newContext();
  // every handle is freed, or freeing the runtime aborts
  const handles: QuickJSHandle[] = [];
  const keep = (h: QuickJSHandle) => {
    handles.push(h);
    return h;
  };
  try {
    // an id ordered in time, as pollux needs
    const bun = keep(vm.newObject());
    vm.setProp(
      bun,
      "randomUUIDv7",
      keep(
        vm.newFunction("randomUUIDv7", () => vm.newString(Bun.randomUUIDv7())),
      ),
    );
    vm.setProp(vm.global, "Bun", bun);
    const exports = keep(
      vm.unwrapResult(vm.evalCode(source, "component.mjs", { type: "module" })),
    );
    const comp = keep(vm.getProp(exports, "default"));
    const options = keep(vm.newObject());
    if (lang) vm.setProp(options, "lang", keep(vm.newString(lang)));
    const returned = keep(
      vm.unwrapResult(
        vm.callFunction(comp, vm.undefined, keep(vm.newString(data)), options),
      ),
    );
    // the promise of an async component: with no timer nor I/O in QuickJS, it
    // is settled once the pending jobs are run, or never will be
    vm.unwrapResult(runtime.executePendingJobs());
    const state = vm.getPromiseState(returned);
    if (state.type === "pending")
      throw new Error("the promise of the component never settles");
    const out = vm.dump(keep(vm.unwrapResult(state)));
    if (typeof out !== "string")
      throw new Error("a component returns the source, a string");
    return out;
  } finally {
    // the module is dropped: an abort here is not the component's error
    try {
      for (const h of handles.reverse()) if (h.alive) h.dispose();
      vm.dispose();
      runtime.dispose();
    } catch {}
  }
};

export default runComponent;
