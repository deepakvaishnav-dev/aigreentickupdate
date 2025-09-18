import React from "react";

export default function CarouselCardsSection({
  carouselCards,
  setCarouselCards,
  insertVariable,
}: any) {
  return (
    <div className="bg-white rounded-lg p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Carousel cards ({carouselCards.length}/5)</h3>
        <button
          className="text-sm text-green-600"
          onClick={() =>
            setCarouselCards([
              ...carouselCards,
              {
                id: Date.now().toString(),
                headerType: "image",
                headerMedia: null,
                bodyText: "",
                buttons: [],
              },
            ])
          }
        >
          Add card
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {carouselCards.map((card: any) => (
          <div key={card.id} className="border rounded p-3 bg-gray-50">
            <div className="h-32 bg-gray-100 rounded mb-2 flex items-center justify-center">
              Preview
            </div>
            <textarea
              value={card.bodyText}
              onChange={(e) =>
                setCarouselCards((prev: any) =>
                  prev.map((c: any) =>
                    c.id === card.id ? { ...c, bodyText: e.target.value } : c
                  )
                )
              }
              className="w-full p-2"
            />
            <div className="flex gap-2 mt-2">
              <button
                className="text-xs text-blue-600"
                onClick={() => insertVariable()}
              >
                Insert variable
              </button>
              <button
                className="text-xs text-red-600"
                onClick={() =>
                  setCarouselCards((prev: any) =>
                    prev.filter((c: any) => c.id !== card.id)
                  )
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
