import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, TreeDeciduous, Building2, Droplets, AlertTriangle, Construction, SunDim, Flame, Waves, X, ZoomIn } from 'lucide-react';

const LegendItem = ({ color, label }) => (
    <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded shadow-sm border border-white/10" style={{ backgroundColor: color }}></div>
        <span className="text-sm text-gray-300">{label}</span>
    </div>
);

const RateCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="glass-panel p-4 flex flex-col justify-between h-full hover:bg-white/5 transition-colors">
        <div className="flex items-start justify-between mb-2">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">{title}</span>
            <Icon className={`w-5 h-5 ${colorClass}`} />
        </div>
        <div className="text-2xl font-bold text-white tracking-tight">
            {value}%
        </div>
    </div>
);

const LayerCard = ({ title, img, onClick }) => (
    <motion.div
        className="glass-panel p-2 cursor-pointer group relative overflow-hidden"
        whileHover={{ y: -5 }}
        onClick={onClick}
    >
        <div className="text-xs text-gray-400 mb-2 uppercase font-bold text-center group-hover:text-white transition-colors">{title}</div>
        <div className="relative aspect-video rounded overflow-hidden">
            <img src={`data:image/png;base64,${img}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <ZoomIn className="text-white w-8 h-8" />
            </div>
        </div>
    </motion.div>
);

const Lightbox = ({ img, title, onClose }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        onClick={onClose}
    >
        <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
        >
            <X className="w-8 h-8 text-white" />
        </button>
        <div className="max-w-7xl max-h-[90vh] relative" onClick={e => e.stopPropagation()}>
            <img src={`data:image/png;base64,${img}`} alt={title} className="max-w-full max-h-[85vh] rounded-lg shadow-2xl border border-white/10" />
            <h3 className="text-center text-white text-xl font-bold mt-4">{title}</h3>
        </div>
    </motion.div>
);

export default function StatsPanel({ data }) {
    const [selectedLayer, setSelectedLayer] = useState(null);

    if (!data || !data.stats) return null;

    const {
        deforestation_rate,
        afforestation_rate,
        urbanization_rate,
        desertification_rate,
        road_expansion_rate,
        water_change_rate,
        fire_scar_rate,
        flood_rate,
        drought_rate,
        construction_rate
    } = data.stats;

    const layers = data.layers || {};

    return (
        <>
            <AnimatePresence>
                {selectedLayer && (
                    <Lightbox
                        img={selectedLayer.img}
                        title={selectedLayer.title}
                        onClose={() => setSelectedLayer(null)}
                    />
                )}
            </AnimatePresence>

            <div className="w-full space-y-8 mt-12 pb-12">

                {/* VERDICT SECTION */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-panel p-8 border-l-4 border-accent-primary relative overflow-hidden bg-gradient-to-r from-bg-secondary to-bg-primary"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <Activity className="w-32 h-32 text-white" />
                    </div>
                    <h3 className="text-accent-primary font-bold text-sm uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> AI Analysis Verdict
                    </h3>
                    <p className="text-xl md:text-2xl text-white font-medium leading-relaxed font-sans">
                        "{data.verdict}"
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* LEFT COL: RATES */}
                    <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <RateCard title="Deforestation" value={deforestation_rate} icon={AlertTriangle} colorClass="text-red-500" />
                        <RateCard title="Afforestation" value={afforestation_rate} icon={TreeDeciduous} colorClass="text-green-500" />
                        <RateCard title="Urban Growth" value={urbanization_rate} icon={Building2} colorClass="text-purple-500" />
                        <RateCard title="Roads" value={road_expansion_rate} icon={Construction} colorClass="text-orange-500" />

                        <RateCard title="Desertification" value={desertification_rate} icon={SunDim} colorClass="text-yellow-500" />
                        <RateCard title="Construction" value={construction_rate} icon={Construction} colorClass="text-cyan-400" />
                        <RateCard title="Flood Risk" value={flood_rate} icon={Waves} colorClass="text-blue-500" />
                        <RateCard title="Fire Scars" value={fire_scar_rate} icon={Flame} colorClass="text-gray-400" />
                    </div>

                    {/* RIGHT COL: LEGEND */}
                    <div className="glass-panel p-6 space-y-4 h-fit">
                        <h4 className="text-white font-bold border-b border-gray-700 pb-2">Analysis Legend</h4>
                        <div className="space-y-2 text-sm">
                            <LegendItem color="#FF0000" label="Deforestation" />
                            <LegendItem color="#00FF00" label="Afforestation" />
                            <LegendItem color="#800080" label="Urbanization" />
                            <LegendItem color="#FFA500" label="Road Infra" />
                            <LegendItem color="#FFFF00" label="Desertification" />
                            <LegendItem color="#00FFFF" label="Construction" />
                            <LegendItem color="#0000FF" label="Flood / Water+" />
                            <LegendItem color="#333333" label="Burn Scars" />
                        </div>
                    </div>
                </div>

                {/* IMAGES GRID */}
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        Detailed Detection Layers
                        <span className="text-xs font-normal text-gray-500 bg-gray-800 px-2 py-1 rounded">Click to expand</span>
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <LayerCard title="Annotated Result" img={data.annotated} onClick={() => setSelectedLayer({ img: data.annotated, title: "Annotated Result" })} />
                        <LayerCard title="Flood Analysis" img={layers.flood} onClick={() => setSelectedLayer({ img: layers.flood, title: "Flood Analysis (Blue)" })} />
                        <LayerCard title="Drought / Dry" img={layers.drought} onClick={() => setSelectedLayer({ img: layers.drought, title: "Drought Analysis" })} />
                        <LayerCard title="Fire Scars" img={layers.fire} onClick={() => setSelectedLayer({ img: layers.fire, title: "Fire/Burn Scars" })} />

                        <LayerCard title="Construction" img={layers.construction} onClick={() => setSelectedLayer({ img: layers.construction, title: "Active Construction" })} />
                        <LayerCard title="Deforestation" img={layers.deforest} onClick={() => setSelectedLayer({ img: layers.deforest, title: "Deforestation Map" })} />
                        <LayerCard title="Pixel Overlay" img={data.overlay} onClick={() => setSelectedLayer({ img: data.overlay, title: "Full Classification Overlay" })} />
                        <LayerCard title="Diff Mask" img={data.grayscale} onClick={() => setSelectedLayer({ img: data.grayscale, title: "Structural Difference Mask" })} />
                    </div>
                </div>

            </div>
        </>
    );
}
