import Particles, { initParticlesEngine } from "@tsparticles/react";
import { useEffect, useMemo, useState } from "react";
import { loadSlim } from "@tsparticles/slim";

const ParticlesComponent = (props) => {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesLoaded = (container) => {
    console.log(container);
  };

  const options = useMemo(
    () => ({
      background: {
        color: { value: "#0D0D0D" },
      },
      fpsLimit: 30, 
      interactivity: {
        events: {
          onClick: { enable: true, mode: "push" },
          onHover: { enable: false },
        },
        modes: { push: { quantity: 1 } },
      },
      particles: {
        color: { value: ["#ff4500", "#ff8c00", "#ffd700"] },
        move: {
          direction: "bottom",
          enable: true,
          outModes: { default: "out" },
          speed: { min: 1, max: 5 }, 
          straight: false,
        },
        number: {
          density: { enable: true, area: 800 },
          value: 100, 
        },
        opacity: { value: 1.0 },
        shape: { type: "circle" },
        size: { value: { min: 3, max: 8 } }, 
      },
      detectRetina: true,
    }),
    []
  );
  
  return <Particles id={props.id} init={particlesLoaded} options={options} />;
};

export default ParticlesComponent;