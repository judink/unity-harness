using System.Collections.Generic;
using Newtonsoft.Json.Linq;
using UnityEditor;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityCliConnector;

namespace Codex.UnityHarness.Editor
{
    [UnityCliTool(Name = "capture_runtime_snapshot", Description = "Capture high-signal runtime state for harness verification.", Group = "harness")]
    public static class CaptureRuntimeSnapshotTool
    {
        public static object HandleCommand(JObject parameters)
        {
            var activeScene = SceneManager.GetActiveScene();
            var roots = activeScene.IsValid() ? activeScene.GetRootGameObjects() : new GameObject[0];
            var player = GameObject.FindWithTag("Player");

            var rootNames = new List<string>();
            foreach (var root in roots)
            {
                rootNames.Add(root.name);
            }

            object playerState = null;
            if (player != null)
            {
                var transform = player.transform;
                playerState = new
                {
                    name = player.name,
                    position = new
                    {
                        x = transform.position.x,
                        y = transform.position.y,
                        z = transform.position.z
                    },
                    rotation = new
                    {
                        x = transform.rotation.eulerAngles.x,
                        y = transform.rotation.eulerAngles.y,
                        z = transform.rotation.eulerAngles.z
                    }
                };
            }

            return new SuccessResponse("Captured runtime snapshot.", new
            {
                scene = activeScene.name,
                path = activeScene.path,
                is_playing = EditorApplication.isPlaying,
                is_paused = EditorApplication.isPaused,
                root_count = roots.Length,
                root_objects = rootNames,
                player = playerState
            });
        }
    }

    [UnityCliTool(Name = "list_root_objects", Description = "List active scene root objects.", Group = "harness")]
    public static class ListRootObjectsTool
    {
        public static object HandleCommand(JObject parameters)
        {
            var activeScene = SceneManager.GetActiveScene();
            var roots = activeScene.IsValid() ? activeScene.GetRootGameObjects() : new GameObject[0];

            var names = new List<string>();
            foreach (var root in roots)
            {
                names.Add(root.name);
            }

            return new SuccessResponse("Listed root objects.", new
            {
                scene = activeScene.name,
                root_objects = names
            });
        }
    }
}

