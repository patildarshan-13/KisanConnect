import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthCard from '../components/AuthCard';
import './Auth.css';
import { API_BASE_URL } from '../config';

const KYC = () => {
  const navigate = useNavigate();
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [cameraStatus, setCameraStatus] = useState('idle'); // idle | streaming | recording

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  useEffect(() => {
    return () => {
      try {
        streamRef.current?.getTracks().forEach((t) => t.stop());
      } catch (e) {
        // ignore cleanup errors
      }
    };
  }, []);

  const userId = localStorage.getItem('kycUserId');

  const startCamera = async () => {
    setMessage('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage('Camera not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraStatus('streaming');
    } catch (error) {
      console.error('Camera error:', error);
      setMessage('Could not access camera. Please allow camera permissions.');
    }
  };

  const stopCamera = () => {
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    } catch (e) {
      // ignore
    } finally {
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraStatus('idle');
    }
  };

  const startRecording = () => {
    setMessage('');
    setRecordedBlob(null);

    const stream = streamRef.current;
    if (!stream) {
      setMessage('Start the camera first.');
      return;
    }

    const chunks = [];
    // Prefer vp9 if possible, but fall back to whatever the browser supports.
    const preferredMimeTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = preferredMimeTypes.find((t) => {
      try {
        return window.MediaRecorder && MediaRecorder.isTypeSupported(t);
      } catch {
        return false;
      }
    });

    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      setRecordedBlob(blob);
      setCameraStatus('streaming');
    };

    recorder.start();
    setCameraStatus('recording');
  };

  const stopRecording = () => {
    try {
      mediaRecorderRef.current?.stop();
    } catch (e) {
      // ignore
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!userId) {
      setMessage('No pending KYC user found. Please register again.');
      return;
    }
    if (!recordedBlob) {
      setMessage('Please record a short face video for KYC.');
      return;
    }

    const webmFile = new File([recordedBlob], `kyc_${userId}.webm`, {
      type: recordedBlob.type || 'video/webm',
    });

    const formData = new FormData();
    formData.append('id', String(userId));
    formData.append('file', webmFile);

    setLoading(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/user/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage(res.data?.message || 'KYC success. You can now login.');
      localStorage.removeItem('kycUserId');
      setTimeout(() => navigate('/login'), 800);
    } catch (error) {
      console.error('KYC error:', error);
      if (error.response) {
        setMessage(typeof error.response.data === 'string' ? error.response.data : JSON.stringify(error.response.data));
      } else {
        setMessage('Backend not reachable. Make sure Django is running on http://127.0.0.1:8000');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="hero-banner">
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1 className="hero-title">KYC Verification</h1>
          <p className="hero-subtitle">Record a short face video to activate your account.</p>
        </div>
      </div>

      <AuthCard title="Face KYC" subtitle="Recorded on your device, verified on the server">
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Camera preview</label>
            <video
              ref={videoRef}
              style={{ width: '100%', borderRadius: 8, marginTop: 8, background: '#111' }}
              playsInline
              muted
            />
          </div>

          <div className="form-group" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {cameraStatus === 'idle' && (
              <button type="button" className="btn-primary" onClick={startCamera} disabled={loading}>
                Start camera
              </button>
            )}

            {cameraStatus !== 'idle' && (
              <button type="button" className="btn-primary" onClick={stopCamera} disabled={loading}>
                Stop camera
              </button>
            )}

            {cameraStatus === 'streaming' && (
              <button type="button" className="btn-primary" onClick={startRecording} disabled={loading}>
                Record
              </button>
            )}

            {cameraStatus === 'recording' && (
              <button type="button" className="btn-primary" onClick={stopRecording} disabled={loading}>
                Stop
              </button>
            )}
          </div>

          {recordedBlob && (
            <div className="form-group">
              <p style={{ margin: 0, color: 'white' }}>Recording ready. Click “Verify KYC”.</p>
            </div>
          )}

          {message && <p style={{ marginTop: 8, color: 'white' }}>{message}</p>}

          <button type="submit" className="btn-primary" disabled={loading || !recordedBlob}>
            {loading ? 'Verifying...' : 'Verify KYC'}
          </button>
        </form>
      </AuthCard>
    </div>
  );
};

export default KYC;

