const services = [
  {
    title: "CV Builder",
    desc: "More than 1000 number of users choose from our over 50 CV Formats.",
  },
  {
    title: "Job Matching",
    desc: "50 Newly submitted jobs, browse and select from the list.",
  },
  {
    title: "Employer Portal",
    desc: "Hire the best hand from over 10,000 job seekers.",
  },
  {
    title: "Skill Development",
    desc: "Access learning paths for career growth and upskilling.",
  },
];

export default function Services() {
  return (
    <section className="px-6 py-20 bg-[#F8FAFC]" id="services">
      <h3 className="text-3xl font-bold text-center text-[#0B0F19]">
        Our Services
      </h3>

      <p className="text-center text-gray-600 mt-3 max-w-2xl mx-auto">
        Everything you need to manage hiring, job discovery, and career growth in one platform.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
        {services.map((s, i) => (
          <div
            key={i}
            className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-lg hover:-translate-y-1 transition duration-200"
          >
            <h4 className="font-semibold text-[#0B0F19]">
              {s.title}
            </h4>

            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              {s.desc}
            </p>

            <div className="mt-4 w-10 h-1 bg-[#00A86B] rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}