import cv2
import mediapipe as mp
import numpy as np
import time

class SignGestureAnalyzer:
    def __init__(self, min_detection_confidence=0.7, min_tracking_confidence=0.7):
        # Initialize MediaPipe Holistic for hands, face, and pose
        self.mp_holistic = mp.solutions.holistic
        self.holistic = self.mp_holistic.Holistic(
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence
        )
        self.mp_drawing = mp.solutions.drawing_utils

    def process_frame(self, frame):
        """
        Process a BGR frame, calculate landmarks, and return coordinates and the annotated image.
        """
        # Convert BGR (OpenCV default) to RGB (MediaPipe requires)
        image = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        image.flags.writeable = False

        # Make prediction
        results = self.holistic.process(image)

        # Draw landmarks back on the image for visualization if needed
        image.flags.writeable = True
        image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)
        
        # Extract features
        landmarks_data = self.extract_keypoints(results)
        
        # Translate gesture heuristically
        translation_text = self.translate_gesture(results)
        
        # Render landmarks on the image (Optional)
        self.draw_styled_landmarks(image, results)
        
        return image, landmarks_data, translation_text

    def extract_keypoints(self, results):
        """
        Extract coordinates into a flattened array for ML model ingestion.
        """
        pose = np.array([[res.x, res.y, res.z, res.visibility] for res in results.pose_landmarks.landmark]).flatten() if results.pose_landmarks else np.zeros(33*4)
        face = np.array([[res.x, res.y, res.z] for res in results.face_landmarks.landmark]).flatten() if results.face_landmarks else np.zeros(468*3)
        lh = np.array([[res.x, res.y, res.z] for res in results.left_hand_landmarks.landmark]).flatten() if results.left_hand_landmarks else np.zeros(21*3)
        rh = np.array([[res.x, res.y, res.z] for res in results.right_hand_landmarks.landmark]).flatten() if results.right_hand_landmarks else np.zeros(21*3)
        return np.concatenate([pose, face, lh, rh])

    def translate_gesture(self, results):
        """
        Uses simple geometric heuristics on hand landmarks to classify basic static signs.
        Refined for SignConnect dashboard.
        """
        hand = None
        is_right = True
        if results.right_hand_landmarks:
            hand = results.right_hand_landmarks.landmark
        elif results.left_hand_landmarks:
            hand = results.left_hand_landmarks.landmark
            is_right = False
            
        if not hand:
            return None
            
        # Simplified heuristics using y-coordinates (lower value is higher on screen)
        # joints: 0: wrist, 4: thumb tip, 8: index tip, 12: middle tip, 16: ring tip, 20: pinky tip
        # mcp joints: 5, 9, 13, 17
        
        index_up = hand[8].y < hand[6].y
        middle_up = hand[12].y < hand[10].y
        ring_up = hand[16].y < hand[14].y
        pinky_up = hand[20].y < hand[18].y
        thumb_up = hand[4].y < hand[2].y # Thumb is special, relative to side or joint
        
        # Additional lateral check for thumb (right/left hand specific)
        if is_right:
            thumb_out = hand[4].x > hand[3].x
        else:
            thumb_out = hand[4].x < hand[3].x

        # "Hello" / Open Palm: 4 main fingers pointing up
        if index_up and middle_up and ring_up and pinky_up:
            return "Hello"
            
        # "Peace" / V-sign: Index and middle up, others down
        if index_up and middle_up and not ring_up and not pinky_up:
            return "Peace"
            
        # "I Love You": Thumb, Index, Pinky up (Middle/Ring down)
        if index_up and pinky_up and thumb_up and not middle_up and not ring_up:
            return "I Love You"
            
        # "Call Me": Thumb and Pinky out, others down
        if thumb_up and pinky_up and not index_up and not middle_up and not ring_up:
            return "Call Me"

        # "Thumbs Up": Thumb pointing up, others roughly folded down
        if thumb_up and not index_up and not middle_up and not ring_up and not pinky_up:
            return "Good / Yes"
            
        # "Thank You": Flat palm moving (static check: all fingers up but closer together)
        # Note: True 'Thank You' is temporal, here we do a simple 'Open hand' variant
        if index_up and middle_up and ring_up and pinky_up and not thumb_up:
            return "Thank You"
            
        return "Thinking..."

    def draw_styled_landmarks(self, image, results):
        # Draw face mesh
        if results.face_landmarks:
            self.mp_drawing.draw_landmarks(
                image, results.face_landmarks, self.mp_holistic.FACEMESH_TESSELATION, 
                self.mp_drawing.DrawingSpec(color=(80,110,10), thickness=1, circle_radius=1),
                self.mp_drawing.DrawingSpec(color=(80,256,121), thickness=1, circle_radius=1)
            )
        # Draw right hand
        if results.right_hand_landmarks:
            self.mp_drawing.draw_landmarks(
                image, results.right_hand_landmarks, self.mp_holistic.HAND_CONNECTIONS,
                self.mp_drawing.DrawingSpec(color=(245,117,66), thickness=2, circle_radius=4),
                self.mp_drawing.DrawingSpec(color=(245,66,230), thickness=2, circle_radius=2)
            )
        # Draw left hand
        if results.left_hand_landmarks:
            self.mp_drawing.draw_landmarks(
                image, results.left_hand_landmarks, self.mp_holistic.HAND_CONNECTIONS,
                self.mp_drawing.DrawingSpec(color=(121,22,76), thickness=2, circle_radius=4),
                self.mp_drawing.DrawingSpec(color=(121,44,250), thickness=2, circle_radius=2)
            )

if __name__ == "__main__":
    # Test pipeline with a dummy camera
    print("Testing ML Pipeline with local camera feed...")
    cap = cv2.VideoCapture(0)
    analyzer = SignGestureAnalyzer()
    
    start_time = time.time()
    
    while cap.isOpened() and (time.time() - start_time) < 10:
        ret, frame = cap.read()
        if not ret:
            break
            
        annotated_image, keypoints = analyzer.process_frame(frame)
        
        cv2.imshow("SignConnect Gesture Detection Test", annotated_image)
        
        if cv2.waitKey(10) & 0xFF == ord('q'):
            break
            
    cap.release()
    cv2.destroyAllWindows()
    print("Test finished. Keypoints shape extracted: ", keypoints.shape if 'keypoints' in locals() else "None")
