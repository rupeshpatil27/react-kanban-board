import "./App.css";
import { KanbanBoard } from "./components/KanbanBoard";

function App() {
  return (
    <main className="min-h-screen bg-linear-to-br from-slate-100 to-slate-200 p-8">
      <div className="max-w-350 mx-auto h-full flex flex-col">
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Workspace
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Manage your workflow seamlessly.
          </p>
        </header>
        <div className="grow overflow-hidden">
          <KanbanBoard />
        </div>
      </div>
    </main>
  );
}

export default App;
