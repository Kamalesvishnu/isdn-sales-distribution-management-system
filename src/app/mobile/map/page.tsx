"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Package, User } from "lucide-react";
import { simulation, Delivery } from "@/lib/simulation";

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
    () => import("react-leaflet").then((mod) => mod.MapContainer),
    { ssr: false }
);
const TileLayer = dynamic(
    () => import("react-leaflet").then((mod) => mod.TileLayer),
    { ssr: false }
);
const Marker = dynamic(
    () => import("react-leaflet").then((mod) => mod.Marker),
    { ssr: false }
);
const Popup = dynamic(
    () => import("react-leaflet").then((mod) => mod.Popup),
    { ssr: false }
);

// Leaflet CSS fix for Next.js
import "leaflet/dist/leaflet.css";

export default function MobileMapPage() {
    const [driverLocation, setDriverLocation] = useState<[number, number] | null>(null);
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [icons, setIcons] = useState<{ person: any, store: any } | null>(null);

    useEffect(() => {
        // Client-side only Leaflet setup
        (async () => {
            const L = (await import("leaflet")).default;

            const person = new L.Icon({
                iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
                shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });

            const store = new L.Icon({
                iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
                shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });

            setIcons({ person, store });
        })();

        // Load deliveries
        setDeliveries(simulation.getDeliveries());

        // Driver Geolocation Tracking
        if ("geolocation" in navigator) {
            const watchId = navigator.geolocation.watchPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setDriverLocation([latitude, longitude]);
                },
                (error) => {
                    console.warn("GPS Access Denied/Error (Using Default Location):", error.message);
                    // Fallback to Colombo for demo if GPS fails/denied
                    setDriverLocation([6.9271, 79.8612]);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 5000
                }
            );

            return () => navigator.geolocation.clearWatch(watchId);
        } else {
            // Fallback if no geolocation support
            setDriverLocation([6.9271, 79.8612]);
        }
    }, []);

    if (!driverLocation) {
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] text-zinc-500">
                <div className="animate-pulse flex flex-col items-center">
                    <User size={48} className="mb-4 text-cyan-400" />
                    <p className="text-xs font-black uppercase tracking-widest">Locating Driver...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[85vh] w-full rounded-3xl overflow-hidden border border-white/10 relative z-0">
            <MapContainer
                center={driverLocation}
                zoom={13}
                scrollWheelZoom={true}
                className="h-full w-full z-0"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Driver Marker */}
                {icons && (
                    <Marker position={driverLocation} icon={icons.person}>
                        <Popup>
                            <div className="text-black font-bold">
                                You (Driver) <br />
                                <span className="text-xs text-zinc-600">Updating Live...</span>
                            </div>
                        </Popup>
                    </Marker>
                )}

                {/* Delivery Stops */}
                {icons && deliveries.map((delivery) => (
                    delivery.location && (
                        <Marker
                            key={delivery.id}
                            position={[delivery.location.lat, delivery.location.lng]}
                            icon={icons.store}
                        >
                            <Popup>
                                <div className="text-black">
                                    <strong className="block text-sm mb-1">{delivery.customer}</strong>
                                    <span className="text-xs flex items-center gap-1">
                                        <Package size={12} /> {delivery.items} Items
                                    </span>
                                    <span className="text-xs block mt-1 text-emerald-600 font-bold">{delivery.status}</span>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>

            {/* Overlay Info */}
            <div className="absolute top-4 left-4 right-4 bg-black/80 backdrop-blur-md p-4 rounded-xl border border-white/10 z-[400]">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-sm font-black text-white uppercase">Live Route</h2>
                        <p className="text-xs text-zinc-400">Tracking active</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold text-emerald-400 uppercase">GPS ON</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
