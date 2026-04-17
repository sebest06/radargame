import { useEffect, useState, useRef } from "react";

const CENTER = 400;

function RadarGame() {
    const [objects, setObjects] = useState([]);
    const [angle, setAngle] = useState(0);
    const [score, setScore] = useState(0);
    const [speed, setSpeed] = useState(0.6);
    const [gameOver, setGameOver] = useState(false);
    const [effects, setEffects] = useState([]);

    const hitSound = useRef(new Audio("/sounds/hit.mp3"));
    const errorSound = useRef(new Audio("/sounds/error.mp3"));

    // 🎯 Animación radar
    useEffect(() => {
        let frame;

        const animate = () => {
            setAngle((prev) => (prev + speed) % 360);
            frame = requestAnimationFrame(animate);
        };

        animate();
        return () => cancelAnimationFrame(frame);
    }, [speed]);

    // ✈️ Spawn objetos
    useEffect(() => {
        if (gameOver) return;

        const interval = setInterval(() => {
            setObjects((prev) => [
                ...prev,
                {
                    id: Date.now() + Math.random(),
                    angle: Math.random() * 360,
                    radius: 80 + Math.random() * 150,
                    type: Math.random() < 0.7 ? "plane" : "clutter",
                    clicked: false,
                },
            ]);
        }, 1000);

        return () => clearInterval(interval);
    }, [gameOver]);

    // 📡 Detección radar
    useEffect(() => {
        setObjects((prev) =>
            prev.filter((obj) => {
                const diff = Math.abs(obj.angle - angle);
                const detected = diff < 2;

                if (detected && !obj.clicked) return false;
                return true;
            })
        );
    }, [angle]);

    // ⏱️ dificultad
    useEffect(() => {
        const interval = setInterval(() => {
            setSpeed((s) => s + 0.05);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    // 🏁 fin
    useEffect(() => {
        const timeout = setTimeout(() => {
            setGameOver(true);
        }, 60000);

        return () => clearTimeout(timeout);
    }, []);

    // 🖱️ click
    const handleClick = (obj) => {
        if (obj.clicked || gameOver) return;

        const pos = toXY(obj.angle, obj.radius);

        if (obj.type === "plane") {
            setScore((s) => s + 10);
            hitSound.current.currentTime = 0;
            hitSound.current.play();

            spawnEffect(pos, "+10", "good");
        } else {
            setScore((s) => s - 5);
            errorSound.current.currentTime = 0;
            errorSound.current.play();

            spawnEffect(pos, "-5", "bad");
        }

        setObjects((prev) =>
            prev.map((o) =>
                o.id === obj.id ? { ...o, clicked: true } : o
            )
        );
    };

    // ✨ efectos flotantes
    const spawnEffect = (pos, text, type) => {
        const id = Date.now();
        setEffects((prev) => [...prev, { id, ...pos, text, type }]);

        setTimeout(() => {
            setEffects((prev) => prev.filter((e) => e.id !== id));
        }, 800);
    };

    // 🔄 coords
    const toXY = (angle, radius) => {
        const rad = (angle * Math.PI) / 180;
        return {
            x: CENTER + radius * Math.cos(rad),
            y: CENTER + radius * Math.sin(rad),
        };
    };

    const restart = () => {
        setObjects([]);
        setScore(0);
        setAngle(0);
        setSpeed(0.6);
        setGameOver(false);
    };

    return (
        <>
            <div className="header">
                <h2>🛡️🛡️ INVAP - RADAR ARGENTINO 🛡️🛡️</h2>
                <h2>Puntaje: {score}</h2>
                {gameOver && (
                    <>
                        <h2>🎉 Fin del juego</h2>
                        <button onClick={restart}>Reiniciar</button>
                    </>
                )}

            </div>
            <div className="container">
                <div className="radar">
                    {/* glow sweep */}
                    <div
                        className="beam glow"
                        style={{ transform: `rotate(${angle}deg)` }}
                    />
                    <div
                        className="beam core"
                        style={{ transform: `rotate(${angle}deg)` }}
                    />

                    {/* objetos */}
                    {objects.map((obj) => {
                        const pos = toXY(obj.angle, obj.radius);

                        return (
                            <div
                                key={obj.id}
                                className={`object ${obj.type} ${obj.clicked ? "clicked" : ""
                                    }`}
                                style={{ left: pos.x, top: pos.y }}
                                onClick={() => handleClick(obj)}
                            >{obj.type == 'plane' ? '🛩️' : '☁️'}</div>
                        );
                    })}

                    {/* efectos */}
                    {effects.map((e) => (
                        <div
                            key={e.id}
                            className={`effect ${e.type}`}
                            style={{ left: e.x, top: e.y }}
                        >
                            {e.text}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default RadarGame;