import { useState } from "react";
import { Button, DeleteButton, FactForm, ListDetail, ListItem, TextButton } from "./ui";

const countFacts = (n) => (n === 1 ? "1 fact" : `${n} facts`);

function Fact({ fact, editing, onEdit, onSave, onCancel, onDelete }) {
  if (editing)
    return (
      <li className="border-b py-3">
        <FactForm
          label="Edit fact"
          initialText={fact.text}
          submitLabel="Save fact"
          onSubmit={onSave}
          onCancel={onCancel}
        />
      </li>
    );
  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-1 border-b py-3">
      <p className="min-w-[200px] flex-1 text-sm leading-relaxed text-text">{fact.text}</p>
      <div className="flex gap-4">
        <TextButton onClick={onEdit}>Edit</TextButton>
        <DeleteButton question="Delete?" onDelete={onDelete} />
      </div>
    </li>
  );
}

export default function Knowledge({ studio, narrow, nav, setNav, notify }) {
  // form: null, "new", or the id of the fact being edited
  const [form, setForm] = useState(null);
  const picked = studio.topics.includes(nav.topic) ? nav.topic : null;
  const topic = picked || (narrow ? null : studio.topics[0]);

  const pick = (t) => {
    setForm(null);
    setNav({ topic: t });
  };
  const save = (run) => {
    run();
    setForm(null);
  };

  return (
    <ListDetail
      narrow={narrow}
      open={Boolean(topic)}
      onBack={() => pick(null)}
      backLabel="Back to topics"
      list={studio.topics.map((t) => (
        <ListItem key={t} active={t === topic} onClick={() => pick(t)}>
          <span className="block text-sm text-text">{t}</span>
          <span className="text-xs text-text-dim">{countFacts(studio.facts.filter((f) => f.topic === t).length)}</span>
        </ListItem>
      ))}
    >
      {topic ? (
        <>
          <h2 className="text-xl font-bold text-text">{topic}</h2>
          <p className="mb-4 mt-1 text-sm text-text-body">The agent reads these sentences before it answers.</p>
          {form === "new" ? (
            <div className="rounded-card border p-4">
              <FactForm
                label="New fact"
                submitLabel="Save fact"
                onSubmit={(text) => save(() => studio.addFact({ text, topic }))}
                onCancel={() => setForm(null)}
              />
            </div>
          ) : (
            <Button variant="primary" onClick={() => setForm("new")}>
              Add a fact
            </Button>
          )}
          <ul className="mt-3">
            {studio.facts
              .filter((f) => f.topic === topic)
              .map((f) => (
                <Fact
                  key={f.id}
                  fact={f}
                  editing={form === f.id}
                  onEdit={() => setForm(f.id)}
                  onSave={(text) => save(() => studio.editFact(f.id, text))}
                  onCancel={() => setForm(null)}
                  onDelete={() => {
                    save(() => studio.deleteFact(f.id));
                    notify("Fact deleted. You can undo it in Changes.");
                  }}
                />
              ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-text-body">No facts left. Undo a change, or start over.</p>
      )}
    </ListDetail>
  );
}
