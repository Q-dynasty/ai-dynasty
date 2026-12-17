import { frontierTopics } from "../data/frontierContent.mjs";
import { toggleItem } from "../utils/learningState";

export default function FrontierPanel({ state, update, onOpenWeek }) {
  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">FRONTIER / 从理解到实践</span>
        <h2>前沿技术，学得有依据。</h2>
        <p>
          先建立基础，再通过小任务理解新的工程方法。专题为人工整理，核验日期不代表实时更新。
        </p>
      </section>
      <div className="frontier-grid">
        {frontierTopics.map((topic) => (
          <article className="card frontier-card" key={topic.id}>
            <div className="tag-row">
              <span className="tag">{topic.level}</span>
              <span className="tag">{topic.minutes} 分钟</span>
            </div>
            <h3>{topic.title}</h3>
            <p>{topic.summary}</p>
            <p className="muted-text">{topic.explanation}</p>
            <div className="section-block">
              <strong>动手任务</strong>
              <p>{topic.task}</p>
            </div>
            <div className="mini-card">
              <strong>验收方式</strong>
              <p>{topic.acceptance}</p>
            </div>
            <p className="source-line">
              <a href={topic.url} target="_blank" rel="noreferrer">
                {topic.source} ↗
              </a>
              <small>来源核验：{topic.checkedAt}</small>
            </p>
            <div className="action-row">
              <button
                className="secondary-button"
                onClick={() => onOpenWeek(topic.weekId)}
              >
                先学关联课程
              </button>
              <button
                className="ghost-button"
                aria-pressed={state.frontier.includes(topic.id)}
                onClick={() =>
                  update((s) => ({
                    ...s,
                    frontier: toggleItem(s.frontier, topic.id),
                  }))
                }
              >
                {state.frontier.includes(topic.id)
                  ? "✓ 已完成专题练习"
                  : "标记专题练习完成"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
