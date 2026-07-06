import privateClient from "../client/private.client";

const watchEndpoints = {
  list: "user/watched",
  add: "user/watched",
  remove: ({ watchId }) => `user/watched/${watchId}`
};

const watchApi = {
  getList: async () => {
    try {
      const response = await privateClient.get(watchEndpoints.list);

      return { response };
    } catch (err) { return { err }; }
  },
  add: async ({
    mediaId,
    mediaType,
    mediaTitle,
    mediaPoster,
    mediaRate
  }) => {
    try {
      const response = await privateClient.post(
        watchEndpoints.add,
        {
          mediaId,
          mediaType,
          mediaTitle,
          mediaPoster,
          mediaRate
        }
      );

      return { response };
    } catch (err) { return { err }; }
  },
  remove: async ({ watchId }) => {
    try {
      const response = await privateClient.delete(watchEndpoints.remove({ watchId }));

      return { response };
    } catch (err) { return { err }; }
  }
};

export default watchApi;
