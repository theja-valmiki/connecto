//! Isolated Windows COM calls for a reusable D3D11 scaling target.
#![allow(
    unsafe_code,
    reason = "windows-rs D3D11 methods require an FFI boundary"
)]
use std::mem::ManuallyDrop;
use windows::{
    Graphics::Capture::Direct3D11CaptureFrame,
    Win32::{
        Graphics::{
            Direct3D11::{
                D3D11_BIND_RENDER_TARGET, D3D11_TEXTURE2D_DESC, D3D11_USAGE_DEFAULT,
                D3D11_VIDEO_FRAME_FORMAT_PROGRESSIVE, D3D11_VIDEO_PROCESSOR_CONTENT_DESC,
                D3D11_VIDEO_PROCESSOR_INPUT_VIEW_DESC, D3D11_VIDEO_PROCESSOR_OUTPUT_VIEW_DESC,
                D3D11_VIDEO_PROCESSOR_STREAM, D3D11_VIDEO_USAGE_PLAYBACK_NORMAL,
                D3D11_VPIV_DIMENSION_TEXTURE2D, D3D11_VPOV_DIMENSION_TEXTURE2D, ID3D11Device,
                ID3D11Texture2D, ID3D11VideoContext, ID3D11VideoDevice, ID3D11VideoProcessor,
                ID3D11VideoProcessorEnumerator, ID3D11VideoProcessorOutputView,
            },
            Dxgi::Common::{DXGI_FORMAT_B8G8R8A8_UNORM, DXGI_RATIONAL, DXGI_SAMPLE_DESC},
        },
        System::WinRT::Direct3D11::IDirect3DDxgiInterfaceAccess,
    },
    core::{Error, Interface, Result},
};
/// Borrow the GPU surface without mapping it to a CPU buffer.
/// # Errors
/// The frame is closed or its surface is incompatible.
pub fn texture(frame: &Direct3D11CaptureFrame) -> Result<ID3D11Texture2D> {
    let access: IDirect3DDxgiInterfaceAccess = frame.Surface()?.cast()?;
    // SAFETY: Query a live WinRT surface for the matching typed COM interface.
    unsafe { access.GetInterface() }
}
/// One processor per device and size pair.
pub struct Scale {
    video: ID3D11VideoDevice,
    context: ID3D11VideoContext,
    enumerator: ID3D11VideoProcessorEnumerator,
    processor: ID3D11VideoProcessor,
    output: ID3D11VideoProcessorOutputView,
    target: ID3D11Texture2D,
}
impl Scale {
    /// Configure progressive BGRA scaling.
    /// # Errors
    /// Driver does not support the requested texture dimensions or video processing.
    pub fn new(device: &ID3D11Device, source: (u32, u32), dest: (u32, u32)) -> Result<Self> {
        let video: ID3D11VideoDevice = device.cast()?;
        // SAFETY: Input descriptions and output slots live for each call. All resources
        // originate from this device and we retain them until all blits are complete.
        unsafe {
            let context = device.GetImmediateContext()?.cast()?;
            let enumerator =
                video.CreateVideoProcessorEnumerator(&D3D11_VIDEO_PROCESSOR_CONTENT_DESC {
                    InputFrameFormat: D3D11_VIDEO_FRAME_FORMAT_PROGRESSIVE,
                    InputFrameRate: DXGI_RATIONAL {
                        Numerator: 30,
                        Denominator: 1,
                    },
                    OutputFrameRate: DXGI_RATIONAL {
                        Numerator: 30,
                        Denominator: 1,
                    },
                    InputWidth: source.0,
                    InputHeight: source.1,
                    OutputWidth: dest.0,
                    OutputHeight: dest.1,
                    Usage: D3D11_VIDEO_USAGE_PLAYBACK_NORMAL,
                })?;
            let processor = video.CreateVideoProcessor(&enumerator, 0)?;
            let mut target = None;
            device.CreateTexture2D(
                &D3D11_TEXTURE2D_DESC {
                    Width: dest.0,
                    Height: dest.1,
                    MipLevels: 1,
                    ArraySize: 1,
                    Format: DXGI_FORMAT_B8G8R8A8_UNORM,
                    SampleDesc: DXGI_SAMPLE_DESC {
                        Count: 1,
                        Quality: 0,
                    },
                    Usage: D3D11_USAGE_DEFAULT,
                    BindFlags: D3D11_BIND_RENDER_TARGET.0.cast_unsigned(),
                    ..Default::default()
                },
                None,
                Some(&raw mut target),
            )?;
            let target = target.ok_or_else(Error::from_thread)?;
            let mut output = None;
            video.CreateVideoProcessorOutputView(
                &target,
                &enumerator,
                &D3D11_VIDEO_PROCESSOR_OUTPUT_VIEW_DESC {
                    ViewDimension: D3D11_VPOV_DIMENSION_TEXTURE2D,
                    ..Default::default()
                },
                Some(&raw mut output),
            )?;
            Ok(Self {
                video,
                context,
                enumerator,
                processor,
                output: output.ok_or_else(Error::from_thread)?,
                target,
            })
        }
    }
    /// Scale a frame on the capture thread.
    /// # Errors
    /// Returns a D3D11 error on incompatible or lost devices.
    pub fn apply(&mut self, input: &ID3D11Texture2D) -> Result<&ID3D11Texture2D> {
        // SAFETY: One input at mip and array index zero. The stream owns the view
        // through the synchronous blit. Release its COM reference on both outcomes.
        unsafe {
            let mut view = None;
            self.video.CreateVideoProcessorInputView(
                input,
                &self.enumerator,
                &D3D11_VIDEO_PROCESSOR_INPUT_VIEW_DESC {
                    ViewDimension: D3D11_VPIV_DIMENSION_TEXTURE2D,
                    ..Default::default()
                },
                Some(&raw mut view),
            )?;
            let mut stream = D3D11_VIDEO_PROCESSOR_STREAM {
                Enable: true.into(),
                pInputSurface: ManuallyDrop::new(Some(view.ok_or_else(Error::from_thread)?)),
                ..Default::default()
            };
            let result = self.context.VideoProcessorBlt(
                &self.processor,
                &self.output,
                0,
                std::slice::from_ref(&stream),
            );
            ManuallyDrop::drop(&mut stream.pInputSurface);
            result?;
        }
        Ok(&self.target)
    }
}
