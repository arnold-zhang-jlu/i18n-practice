import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import "./App.css";

type Task = { id: number; title: string; completed: boolean };

function App() {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setTasks((current) => [
      ...current,
      { id: Date.now(), title, completed: false },
    ]);
    setDraft("");
  };

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  return (
    <main className="app-shell">
      <section className="todo-card">
        <div className="language-switcher" aria-label={t("languageLabel")}>
          <button
            className={i18n.language === "zh" ? "active" : ""}
            onClick={() => i18n.changeLanguage("zh")}
            type="button"
          >
            {t("chinese")}
          </button>
          <button
            className={i18n.language === "en" ? "active" : ""}
            onClick={() => i18n.changeLanguage("en")}
            type="button"
          >
            {t("english")}
          </button>
        </div>

        <header>
          <span className="eyebrow">i18n · STEP 01</span>
          <h1>{t("appTitle")}</h1>
          <p>{t("appDescription")}</p>
        </header>

        <form onSubmit={addTask}>
          <input
            aria-label={t("inputPlaceholder")}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("inputPlaceholder")}
            value={draft}
          />
          <button type="submit">{t("addTask")}</button>
        </form>

        {tasks.length === 0 ? (
          <p className="empty-state">{t("emptyState")}</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id}>
                <label>
                  <input
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    type="checkbox"
                  />
                  <span className={task.completed ? "completed" : ""}>
                    {task.title}
                  </span>
                </label>
                <button onClick={() => deleteTask(task.id)} type="button">
                  {t("deleteTask")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
