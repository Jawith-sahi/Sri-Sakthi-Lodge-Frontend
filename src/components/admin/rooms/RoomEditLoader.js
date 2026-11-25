"use client";

import { useEffect, useState } from "react";
import { RoomForm } from "@/components/admin/rooms/RoomForm";
import { Button, LinkButton } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";
import { LuxuryLoader } from "@/components/ui/Spinner";
import { adminGetRoom, adminListRooms } from "@/lib/api/rooms.api";
import { getAdminErrorMessage } from "@/lib/api/errors";

function getValidRoomKey(val) {
  if (!val) return null;
  const str = String(val).trim();
  if (str === "edit" || str === "new" || str === "undefined" || str === "null") return null;
  return str;
}

export function RoomEditLoader({ id }) {
  const [state, setState] = useState({ loading: true, room: null, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState({ loading: true, room: null, error: null });

    // Securely handle edit key internally without exposing in the browser URL
    let targetKey = getValidRoomKey(id);
    if (typeof window !== "undefined") {
      let queryKey = null;
      if (window.location.search) {
        const params = new URLSearchParams(window.location.search);
        queryKey = getValidRoomKey(params.get("id") || params.get("key") || params.get("room") || params.get("edit") || params.get("slug"));
      }
      const effectiveKey = targetKey || queryKey;
      if (effectiveKey) {
        sessionStorage.setItem("admin_edit_room_key", String(effectiveKey));
        targetKey = String(effectiveKey);
      } else {
        targetKey = getValidRoomKey(sessionStorage.getItem("admin_edit_room_key"));
      }

      // Immediately hide/strip any query string or dynamic ID from the address bar
      if (window.location.search || window.location.pathname !== "/admin/rooms/edit") {
        window.history.replaceState({}, "", "/admin/rooms/edit");
      }
    }

    if (!targetKey) {
      setState({
        loading: false,
        room: null,
        error: { code: "no_key", message: "No room selected for editing. Please choose a room from the list." },
      });
      return;
    }

    const fetchRoom = async () => {
      let numericId = targetKey;
      if (!/^\d+$/.test(String(targetKey))) {
        const paged = await adminListRooms({ limit: 100 });
        const list = paged?.items || (Array.isArray(paged) ? paged : []);
        const matched = list.find((r) => r.slug === targetKey || String(r.id) === String(targetKey));
        if (!matched) {
          const notFound = new Error("Room not found");
          notFound.code = "not_found";
          notFound.status = 404;
          throw notFound;
        }
        numericId = matched.id;
      }
      return await adminGetRoom(numericId);
    };

    fetchRoom()
      .then((room) => alive && setState({ loading: false, room, error: null }))
      .catch((e) => alive && setState({ loading: false, room: null, error: e }));

    return () => {
      alive = false;
    };
  }, [id, tick]);

  if (state.loading) {
    return (
      <div className="rounded-2xl border border-line bg-white p-12 shadow-card">
        <LuxuryLoader />
      </div>
    );
  }
  if (state.error) {
    return (
      <ErrorState
        title={
          state.error.code === "no_key"
            ? "No room selected"
            : state.error.code === "not_found"
            ? "Room not found"
            : "We could not load this room"
        }
        body={state.error.message || getAdminErrorMessage(state.error)}
        action={
          <>
            <Button variant="outline" onClick={() => setTick((n) => n + 1)}>Try again</Button>
            <LinkButton plain href="/admin/rooms" variant="ghost">Back to rooms</LinkButton>
          </>
        }
      />
    );
  }
  return <RoomForm room={state.room} />;
}
