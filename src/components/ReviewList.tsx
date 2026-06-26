import { Star } from "lucide-react";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  lead: { clientName: string };
}

interface ReviewListProps {
  reviews: Review[];
}

export function ReviewList({ reviews }: ReviewListProps) {
  if (!reviews.length) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">
        Avis clients ({reviews.length})
      </h2>
      {reviews.map((review) => (
        <div key={review.id} className="bg-gray-50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.rating
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{review.lead.clientName}</span>
          </div>
          {review.comment && (
            <p className="text-gray-700 text-sm">{review.comment}</p>
          )}
        </div>
      ))}
    </div>
  );
}