import { useEffect, useRef } from "react";
import lottie from "lottie-web";
import "../styles/login-animation.css";

export default function LoginAnimation() {
  const animRef = useRef(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: animRef.current,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: {
        v: "5.7.4",
        fr: 60,
        ip: 0,
        op: 240,
        w: 300,
        h: 300,
        nm: "MiStock Float",
        ddd: 0,
        assets: [
          {
            id: "mistock-icon",
            w: 180,
            h: 180,
            u: "",
            p: "/icons/mistock-180.png",
            e: 0,
          },
        ],
        layers: [
          {
            ddd: 0,
            ind: 1,
            ty: 2,
            nm: "MiStock Icon",
            refId: "mistock-icon",
            sr: 1,
            ks: {
              o: { a: 0, k: 100 },
              r: { a: 0, k: 0 },
              p: {
                a: 1,
                k: [
                  {
                    t: 0,
                    s: [150, 150, 0],
                    e: [150, 140, 0],
                    i: { x: [0.42], y: [1] },
                    o: { x: [0.58], y: [0] },
                  },
                  {
                    t: 120,
                    s: [150, 140, 0],
                    e: [150, 155, 0],
                    i: { x: [0.42], y: [1] },
                    o: { x: [0.58], y: [0] },
                  },
                  { t: 240 },
                ],
              },
              a: { a: 0, k: [90, 90, 0] },
              s: {
                a: 1,
                k: [
                  { t: 0, s: [92, 92, 100], e: [100, 100, 100] },
                  { t: 20 },
                ],
              },
            },
            ao: 0,
          },
        ],
      },
    });

    return () => anim.destroy();
  }, []);

  return (
    <div className="login-anim-container">
      <div className="glow"></div>
      <div className="login-anim" ref={animRef}></div>
    </div>
  );
}
