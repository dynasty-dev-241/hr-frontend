const services = [
  {
    title: "CV Builder",
    desc: "More than 1,000 users choose from our collection of over 50 CV formats.",
  },
  {
    title: "Job Matching",
    desc: "Over 50 newly submitted jobs daily, browse and apply directly from our carefully crafted job list.",
  },
  {
    title: "Employer Portal",
    desc: "Hire the best hands for your team from our pool of over 10,000 job seekers.",
  },
  {
    title: "Skill Development",
    desc: "Access curated learning paths designed for rapid career growth and upskilling.",
  },
]


export default function Services() {
  return (
    <section id="services" className="scroll-mt-16 bg-[#F8FAFC] px-6 py-20">
      <h3 className="text-center text-3xl font-bold text-[#0B0F19]">Our Services</h3>

      <p className="mx-auto mt-3 max-w-2xl text-center text-gray-600">
        Everything you need to manage hiring, job discovery, and career growth in one platform.
      </p>

      <div className="mx-auto mt-12 grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-4">
        {services.map((s) => (
          <div key={s.title} className="rounded-xl border border-gray-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg">
            <h4 className="font-semibold text-[#0B0F19]">{s.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{s.desc}</p>
            <div className="mt-4 h-1 w-10 rounded-full bg-[#00A86B]" />
          </div>
        ))}
      </div>
    </section>
  );
}