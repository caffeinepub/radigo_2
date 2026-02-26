import React from 'react';
import { X, ZoomIn } from 'lucide-react';
import { ExternalBlob } from '../backend';

interface CaptainDocumentModalProps {
    blob: ExternalBlob;
    label: string;
    onClose: () => void;
}

export default function CaptainDocumentModal({ blob, label, onClose }: CaptainDocumentModalProps) {
    const imageUrl = blob.getDirectURL();

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

            {/* Modal Content */}
            <div
                className="relative z-10 bg-card rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <div className="flex items-center gap-2">
                        <ZoomIn className="w-4 h-4 text-primary" />
                        <span className="font-semibold text-foreground">{label}</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Image */}
                <div className="p-4 bg-muted/30 flex items-center justify-center min-h-64">
                    <img
                        src={imageUrl}
                        alt={label}
                        className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-md"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YxZjVmOSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTRhM2I4IiBmb250LXNpemU9IjE0Ij5JbWFnZSBub3QgYXZhaWxhYmxlPC90ZXh0Pjwvc3ZnPg==';
                        }}
                    />
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-border bg-muted/20">
                    <p className="text-xs text-muted-foreground text-center">
                        Click outside or press the × button to close
                    </p>
                </div>
            </div>
        </div>
    );
}
