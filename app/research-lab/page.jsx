import ActivationExplorer from "../../components/ActivationExplorer";
import LiveNeuralNetwork from "../../components/LiveNeuralNetwork";
export const metadata={title:"Research Lab"};
export default function ResearchLab(){
  return <main id="main" className="wrap interior-page">
    <div className="page-heading"><h1>Research Lab</h1><p>Explore machine learning through interactive experiments.</p></div>
    <section className="lab-card network-lab">
      <div className="lab-card-heading"><h2>Neural network training</h2><p>A two-hidden-layer classifier trained in your browser. Nodes show one training example; each update uses the mean gradient of all 96 synthetic XOR examples. The loss and accuracy are measured on those training examples, not a held-out test set.</p></div>
      <LiveNeuralNetwork compact/>
    </section>
    <ActivationExplorer/>
  </main>;
}
