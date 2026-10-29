
import { useCallback, useEffect, useState } from "react";
import { getPublishedTestimonials } from "../api/testimonials";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function StarRating({ rating }) {
  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          aria-hidden="true"
          className={
            star <= rating ? "text-amber-400" : "text-gray-200"
          }
        >
          ★
        </span>
      ))}
    </div>
  );
}

function TestimonialCard({ testimonial }) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const showAvatar =
    Boolean(testimonial.avatarUrl) && !avatarFailed;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <StarRating rating={testimonial.rating} />

      <blockquote className="mt-5 flex-1 text-sm leading-7 text-gray-600">
        “{testimonial.quote}”
      </blockquote>

      <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5">
        {showAvatar ? (
          <img
            src={testimonial.avatarUrl}
            alt=""
            loading="lazy"
            onError={() => setAvatarFailed(true)}
            className="h-12 w-12 shrink-0 rounded-full border border-gray-100 object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#064E3B] font-semibold text-white"
          >
            {getInitials(testimonial.name) || "HR"}
          </div>
        )}

        <div className="min-w-0">
          <h4 className="truncate font-semibold text-[#0B0F19]">
            {testimonial.name}
          </h4>

          <p className="mt-1 text-sm text-gray-500">
            {[testimonial.role, testimonial.company]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>
    </article>
  );
}

function TestimonialSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6"
    >
      <div className="h-4 w-24 rounded bg-gray-200" />
      <div className="mt-6 space-y-3">
        <div className="h-3 rounded bg-gray-100" />
        <div className="h-3 rounded bg-gray-100" />
        <div className="h-3 w-3/4 rounded bg-gray-100" />
      </div>
      <div className="mt-8 flex items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-28 rounded bg-gray-200" />
          <div className="h-3 w-20 rounded bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const loadTestimonials = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const data = await getPublishedTestimonials(1, 6);

      if (signal.aborted) return;

      setTestimonials(
        Array.isArray(data?.testimonials) ? data.testimonials : []
      );
    } catch (err) {
      if (signal.aborted) return;

      setError(
        err.message || "We couldn't load testimonials right now."
      );
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadTestimonials(controller.signal);

    return () => controller.abort();
  }, [loadTestimonials, retryCount]);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="bg-[#F8FAFC] px-6 py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#064E3B]">
            Community Stories
          </p>

          <h2
            id="testimonials-heading"
            className="mt-3 text-3xl font-bold text-[#0B0F19] md:text-4xl"
          >
            Hear It From Our Community
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            Discover what job seekers and employers have to say
            about their experience with HR Nexus.
          </p>
        </div>

        {loading && (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <TestimonialSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div
            className="mx-auto mt-12 max-w-xl rounded-xl border border-red-200 bg-white p-6 text-center"
            role="alert"
          >
            <p className="font-medium text-gray-800">
              We couldn't load the testimonials.
            </p>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 rounded-md bg-[#064E3B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#053D2E]"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && testimonials.length === 0 && (
          <p className="mt-12 text-center text-gray-500">
            Community stories will appear here soon.
          </p>
        )}

        {!loading && !error && testimonials.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial._id}
                testimonial={testimonial}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
