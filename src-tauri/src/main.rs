//! Windows desktop binary entrypoint for `DualConnect`.

// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    dualconnect_lib::run();
}
