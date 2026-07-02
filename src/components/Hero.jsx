
import { useNavigate } from "react-router-dom";

export default function Hero() {

  const navigate = useNavigate();
  
  const CreateCVBtn = () => {
    window.location.href = "https://google.com";
  }

  const BrowseJobsBtn = () => {
    window.location.href = "/demo-browse-jobs-page";
  }
  return (
    <section className="px-6 py-24 text-center bg-white">
      <h2 className="text-5xl font-bold leading-tight text-[#0B0F19] max-w-3xl mx-auto">
        One Platform for Jobs, CVs, and Career Growth
      </h2>

      <p className="mt-5 text-gray-600 max-w-2xl mx-auto text-lg">
        Build professional CVs, discover job opportunities, and connect to the Nigerian labour market—whether you're skilled or unskilled.
      </p>

      <div className="mt-8 flex justify-center gap-4">
        <button className="bg-[#00A86B] text-white px-6 py-3 rounded-md hover:opacity-90 transition font-medium cursor-pointer" onClick={() => navigate("/demo-create-cv")}>
          Create CV
        </button>

        <button className="border border-gray-300 text-[#0B0F19] px-6 py-3 rounded-md hover:bg-gray-100 transition cursor-pointer" onClick={() => navigate("/demo-browse-jobs")}>
          Browse Jobs
        </button>
        <h2>Hey there!!!!!!!!!!!!!!!!!</h2>
      </div>
    </section>
  );
}