// LEGACY (chat v1): not used by the app, kept as development history.
import avata from "../../../assets/img/avata.jpg";
import ReactMarkdown from "react-markdown";

export default function BotMessage({ message }) {
  return (
    <div className="flex items-end gap-x-2 w-full h-auto">
      <div className="hidden md:block md:h-12 md:w-12 rounded-full overflow-hidden flex-shrink-0">
        <img className="h-full w-full" src={avata} alt="" />
      </div>
      <div className="bg-tertiary-color px-2 py-2 md:px-6 md:py-3 rounded-md prose prose-invert max-w-none">
        <ReactMarkdown
          components={{
            a: ({ node, ...props }) => (
              // eslint-disable-next-line jsx-a11y/anchor-has-content
              <a
                {...props}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 underline"
              />
            ),
          }}
        >
          {message}
        </ReactMarkdown>
      </div>
    </div>
  );
}
