import React from "react";

export default function ButtonsSection({ buttons, onChange }: any) {
  return (
    <div className="bg-white rounded-lg p-4">
      <h3 className="text-sm font-medium">Buttons</h3>
      <p className="text-xs text-gray-500">Add quick replies, URLs or phone buttons</p>
      <div className="mt-3">
        <button className="text-sm text-green-600">Add Button</button>
      </div>
    </div>
  );
}
