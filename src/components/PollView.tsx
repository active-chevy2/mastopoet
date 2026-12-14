import { Post } from "./PostItem";

export default function PollView({ poll }: { poll: Post["poll"] }) {
  if (!poll) return null;
  const topVotes = Math.max(...poll.map((i) => i.votesCount));

  return (
    <div className="poll">
      {poll.map((option, index) => (
        <div className="poll-option" key={`${option.title}-${index}`}>
          <p className="option-title">
            <strong>{option.percentage}%</strong> {option.title}
          </p>
          <div
            className={`option-bar ${
              topVotes === option.votesCount ? "winner" : ""
            }`}
            style={{ width: `${option.percentage}% ` }}
          />
        </div>
      ))}
    </div>
  );
}
