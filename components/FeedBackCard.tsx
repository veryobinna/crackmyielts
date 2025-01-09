// app/components/FeedbackCard.tsx

import React from "react";

interface FeedbackCardProps {
  title: string;
  score: number;
  comment: string;
  getScoreColor: (score: number) => string;
}

const FeedbackCard: React.FC<FeedbackCardProps> = ({
  title,
  score,
  comment,
  getScoreColor,
}) => {
  return (
    <div className="p-4 bg-gray-50 rounded-lg shadow-sm">
      {/* Flex container for title and score */}
      <div className="flex items-center justify-between mb-2">
        <h5 className="font-medium text-sm capitalize">{title}</h5>
        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(
            score
          )}`}
        >
          {score}
        </span>
      </div>
      {/* Comment Section */}
      <p className="text-sm text-gray-600">{comment}</p>
    </div>
  );
};

export default FeedbackCard;
