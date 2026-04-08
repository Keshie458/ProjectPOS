'use client';
import { useEffect, useRef } from 'react';
import Quagga from '@ericblade/quagga2';

interface BarcodeScannerProps {
    onDetected: (barcode: string) => void;
    onClose: () => void;
}

export function BarcodeScanner({ onDetected, onClose }: BarcodeScannerProps) {
    const scannerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let active = true;

        // Delay initialization slightly to avoid React Strict Mode double-mount race condition
        // which breaks Quagga's internal singleton state.
        const initTimeout = setTimeout(() => {
            if (scannerRef.current && active) {
                Quagga.init(
                    {
                        inputStream: {
                            type: 'LiveStream',
                            target: scannerRef.current,
                            constraints: {
                                // Removed strict width/height. Allowing default resolution prevents NaN dimension errors on some webcams.
                                facingMode: 'environment',
                            },
                        },
                        locator: {
                            patchSize: 'medium',
                            halfSample: true,
                        },
                        numOfWorkers: navigator.hardwareConcurrency || 4,
                        decoder: {
                            readers: [
                                'ean_reader',
                                'ean_8_reader',
                                'upc_reader',
                                'upc_e_reader',
                                'code_128_reader',
                                'code_39_reader',
                            ],
                        },
                        locate: true,
                    },
                    (err) => {
                        if (err) {
                            console.error('Error starting Quagga:', err);
                            return;
                        }
                        if (active) {
                            Quagga.start();
                        }
                    }
                );

                // Listen for successful scans
                Quagga.onDetected((result) => {
                    if (result.codeResult && result.codeResult.code) {
                        onDetected(result.codeResult.code);
                    }
                });
            }
        }, 100); // Using 100ms as per the provided code example

        return () => {
            active = false;
            clearTimeout(initTimeout); // Clear the timeout if the component unmounts before it fires
            Quagga.offDetected();
            Quagga.stop();
        };
    }, [onDetected]);

    return (
        <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50 p-4">
            <div className="bg-white p-4 rounded-2xl w-full max-w-lg shadow-xl relative">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Scan Barcode</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                        Close
                    </button>
                </div>

                <div
                    ref={scannerRef}
                    className="w-full aspect-video bg-black rounded-lg overflow-hidden [&>video]:w-full [&>video]:h-full [&>video]:object-cover [&>canvas]:hidden relative flex items-center justify-center"
                >
                    <div className="absolute w-[80%] h-0.5 bg-red-500 shadow-[0_0_10px_red] z-10 animate-pulse"></div>
                </div>

                <p className="text-center text-sm text-gray-500 mt-4">
                    Position the barcode across the red line to scan.
                </p>
            </div>
        </div>
    );
}
