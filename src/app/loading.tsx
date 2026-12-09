import RiveCanvas from "@/shared/components/rive-canvas";

export default function Loading() {
  return (
    <div role="status" className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-2 py-12">
      <div className="size-40">
        <RiveCanvas src="/assets/rive/astryss-loading-screen.riv" artboard="Loading" stateMachine="Loading loop" />
      </div>
      <p className="font-semibold">Hacking NASA for data . . .</p>
    </div>
  );
}
